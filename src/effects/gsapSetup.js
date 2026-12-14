// ScrollTrigger is a GSAP add-on: it has to be registered once before use.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const calmMotionOk = "(prefers-reduced-motion: no-preference)";
export { gsap, ScrollTrigger };
