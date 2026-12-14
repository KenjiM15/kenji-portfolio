import { useEffect } from "react";
import { calmMotionOk, gsap } from "./gsapSetup";

// Fills the gold line beside the timeline as you scroll past it.
export default function TimelineLine() {
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(calmMotionOk, () => {
      gsap.fromTo(
        ".timeline",
        { "--fill": 0 },
        {
          "--fill": 1,
          ease: "none",
          // scrub ties the animation to the scroll position, forwards and back.
          scrollTrigger: { trigger: ".timeline", start: "top 75%", end: "bottom 60%", scrub: true },
        },
      );
    });

    return () => mm.revert();
  }, []);

  return null;
}
