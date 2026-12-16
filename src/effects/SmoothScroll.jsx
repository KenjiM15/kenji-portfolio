import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { calmMotionOk, gsap, ScrollTrigger } from "./gsapSetup";
import { setSmoothScroll } from "./scrollControl";

// Makes the mouse wheel glide instead of jumping in steps, so the scroll animations move smoothly.
// Touch screens keep their own scrolling, which already glides.
export default function SmoothScroll() {
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(calmMotionOk, () => {
      // anchors: links like #projects glide there too, stopping below the menu (scroll-padding).
      const lenis = new Lenis({ anchors: true });
      setSmoothScroll(lenis);

      // GSAP and Lenis share one clock, and ScrollTrigger hears about every scroll step.
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (seconds) => lenis.raf(seconds * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      return () => {
        gsap.ticker.remove(tick);
        gsap.ticker.lagSmoothing(500, 33); // GSAP's usual setting
        setSmoothScroll(null);
        lenis.destroy();
      };
    });

    return () => mm.revert();
  }, []);

  return null;
}
