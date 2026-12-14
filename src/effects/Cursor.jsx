import { useEffect, useRef } from "react";
import { calmMotionOk, gsap } from "./gsapSetup";

// A gold ring that follows the mouse and grows over things you can click.
export default function Cursor() {
  const ring = useRef(null); // will point at the <div> below

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(`(pointer: fine) and ${calmMotionOk}`, () => {
      // quickTo is a fast, reusable "move there" function.
      const moveX = gsap.quickTo(ring.current, "x", { duration: 0.35, ease: "power3" });
      const moveY = gsap.quickTo(ring.current, "y", { duration: 0.35, ease: "power3" });

      const follow = (event) => {
        gsap.set(ring.current, { display: "block" });
        moveX(event.clientX);
        moveY(event.clientY);
        const clickable = event.target.closest("a, button");
        gsap.to(ring.current, { scale: clickable ? 1.8 : 1, duration: 0.2 });
      };

      window.addEventListener("mousemove", follow);
      return () => window.removeEventListener("mousemove", follow);
    });

    return () => mm.revert();
  }, []);

  return <div className="cursor" ref={ring} aria-hidden="true" />;
}
