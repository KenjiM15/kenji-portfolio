import { useEffect } from "react";
import { calmMotionOk, gsap } from "./gsapSetup";

// Buttons lean towards the mouse. Only for real mice, not touch screens.
export default function MagneticButtons() {
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(`(pointer: fine) and ${calmMotionOk}`, () => {
      const buttons = gsap.utils.toArray("a.button");

      const pull = (event) => {
        const button = event.currentTarget;
        const box = button.getBoundingClientRect();
        gsap.to(button, {
          x: (event.clientX - box.left - box.width / 2) * 0.3,
          y: (event.clientY - box.top - box.height / 2) * 0.3,
          duration: 0.3,
        });
      };
      const release = (event) => gsap.to(event.currentTarget, { x: 0, y: 0, duration: 0.5 });

      buttons.forEach((button) => {
        button.addEventListener("mousemove", pull);
        button.addEventListener("mouseleave", release);
      });

      return () => {
        buttons.forEach((button) => {
          button.removeEventListener("mousemove", pull);
          button.removeEventListener("mouseleave", release);
        });
      };
    });

    return () => mm.revert();
  }, []);

  return null;
}
