import { useEffect } from "react";
import { calmMotionOk, gsap, ScrollTrigger } from "./gsapSetup";

// Things you can play with.
const TARGETS = ".project-row h3, .chapter-word"; // what leans while you scroll
const MOST = 4; // the most it leans, in degrees
const SPEED = 400; // bigger = it needs a faster scroll to lean the same amount

// The big titles lean a little with the speed of your scroll, then settle when you stop.
export default function ScrollStretch() {
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(calmMotionOk, () => {
      const lean = { skew: 0 }; // the current lean, eased back to 0 by GSAP
      const clamp = gsap.utils.clamp(-MOST, MOST);
      const apply = () => gsap.set(TARGETS, { skewY: lean.skew, transformOrigin: "0% 50%" });

      const trigger = ScrollTrigger.create({
        onUpdate: (self) => {
          const skew = clamp(self.getVelocity() / -SPEED); // scrolling down leans them back
          // Only a faster scroll changes it; otherwise the lean keeps easing back.
          if (Math.abs(skew) > Math.abs(lean.skew)) {
            lean.skew = skew;
            gsap.to(lean, { skew: 0, duration: 0.8, ease: "power3", overwrite: true, onUpdate: apply });
          }
        },
      });

      return () => {
        trigger.kill();
        gsap.killTweensOf(lean);
        gsap.set(TARGETS, { skewY: 0 }); // stand them back up
      };
    });
    return () => mm.revert();
  }, []);

  return null;
}
