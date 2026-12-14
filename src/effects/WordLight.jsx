import { useEffect } from "react";
import { calmMotionOk, gsap } from "./gsapSetup";

// Your story lights up word by word as you scroll down (and dims again going up).
export default function WordLight() {
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(calmMotionOk, () => {
      gsap.from(".story .word", {
        opacity: 0.15,
        ease: "none",
        stagger: 0.1,
        // scrub: the animation follows the scrollbar instead of playing on its own.
        scrollTrigger: { trigger: ".story", start: "top 85%", end: "bottom 55%", scrub: true },
      });
    });

    return () => mm.revert();
  }, []);

  return null;
}
