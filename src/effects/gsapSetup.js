// ScrollTrigger is a GSAP add-on: it has to be registered once before use.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const calmMotionOk = "(prefers-reduced-motion: no-preference)";
export { gsap, ScrollTrigger };

// Scroll animations measure the page once. If the page's size changes afterwards (the name
// re-sizes when its font arrives, a picture loads, the scrollbar appears), measure again, or
// pinned parts lock in the wrong place and jump.
if (typeof ResizeObserver !== "undefined") {
  const size = () => `${document.body.scrollHeight}x${document.documentElement.clientWidth}`;
  let last = "";
  let timer;
  ScrollTrigger.addEventListener("refresh", () => (last = size()));
  new ResizeObserver(() => {
    if (size() === last) return;
    clearTimeout(timer);
    timer = setTimeout(() => ScrollTrigger.refresh(), 150);
  }).observe(document.body);
}
