import { useEffect } from "react";
import { willPlayIntro } from "./effects/introState";

// Opening a link like ".../#contact" should land on Contact.
// The browser tries this itself, but too early: React hasn't drawn the page yet, and the
// effects (the pinned Spotlight, fonts loading) still change where things are. So once the
// page has fully loaded and settled, jump there ourselves.
export default function useJumpToHash() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id || willPlayIntro) return; // the intro plays instead and starts at the top

    let cancelled = false;
    // Never mind if the visitor already started scrolling.
    const stop = () => (cancelled = true);
    addEventListener("wheel", stop, { passive: true, once: true });
    addEventListener("touchmove", stop, { passive: true, once: true });

    const jump = () => {
      if (cancelled) return;
      // scrollIntoView keeps the gap for the menu (scroll-padding-top in index.css).
      document.getElementById(id)?.scrollIntoView({ block: "start" });
    };

    // Wait for the page and fonts to load, then one more moment for the effects to measure.
    const loaded = document.readyState === "complete" ? Promise.resolve() : new Promise((r) => addEventListener("load", r, { once: true }));
    Promise.all([loaded, document.fonts?.ready]).then(() => setTimeout(jump, 100));

    return () => {
      cancelled = true;
      removeEventListener("wheel", stop);
      removeEventListener("touchmove", stop);
    };
  }, []);
}
