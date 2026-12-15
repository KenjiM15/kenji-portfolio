import { useEffect } from "react";
import { calmMotionOk, gsap } from "./gsapSetup";

// Depth on the title screen: your photo drifts against the mouse and your name drifts with it,
// so they feel like two layers. Only with a mouse (not touch), and never under reduced motion.
export default function HeroDepth() {
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(`${calmMotionOk} and (pointer: fine)`, () => {
      const hero = document.querySelector(".hero");
      // quickTo makes one reusable animation per property: cheap to call on every mouse move.
      const photo = {
        x: gsap.quickTo(".hero-figure img", "x", { duration: 0.6, ease: "power3.out" }),
        y: gsap.quickTo(".hero-figure", "y", { duration: 0.6, ease: "power3.out" }),
      };
      const name = {
        x: gsap.quickTo(".hero-name", "x", { duration: 0.8, ease: "power3.out" }),
        y: gsap.quickTo(".hero-name", "y", { duration: 0.8, ease: "power3.out" }),
      };

      const onMove = (event) => {
        // -1 at the left or top edge of the screen, +1 at the right or bottom.
        const dx = (event.clientX / innerWidth) * 2 - 1;
        const dy = (event.clientY / innerHeight) * 2 - 1;
        photo.x(dx * -14);
        photo.y(dy * -8);
        name.x(dx * 8);
        name.y(dy * 4);
      };
      const onLeave = () => [photo.x, photo.y, name.x, name.y].forEach((move) => move(0));

      hero.addEventListener("pointermove", onMove);
      hero.addEventListener("pointerleave", onLeave);
      return () => {
        hero.removeEventListener("pointermove", onMove);
        hero.removeEventListener("pointerleave", onLeave);
      };
    });

    return () => mm.revert();
  }, []);

  return null;
}
