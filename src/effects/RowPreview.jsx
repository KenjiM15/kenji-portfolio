import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { calmMotionOk, gsap } from "./gsapSetup";

// In the project list, a screenshot of the project follows the mouse while you hover over its row.
// It lags a little behind, tilts in the direction you move and swings back (follow-through).
// Only with a mouse and when motion is welcome; phones show a thumbnail in the row instead.
export default function RowPreview() {
  const boxRef = useRef(null);
  const imgRef = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(`(pointer: fine) and (hover: hover) and (min-width: 761px) and ${calmMotionOk}`, () => {
      const box = boxRef.current;
      const img = imgRef.current;
      const moveX = gsap.quickTo(box, "x", { duration: 0.5, ease: "power3.out" });
      const moveY = gsap.quickTo(box, "y", { duration: 0.5, ease: "power3.out" });
      const tilt = gsap.quickTo(box, "rotation", { duration: 0.6, ease: "power3.out" });
      let current = null; // the row under the mouse, if it has a screenshot
      let lastX = 0;
      let settle = null; // the timer that straightens it again

      const show = (row) => {
        current = row;
        if (img.getAttribute("src") !== row.dataset.cover) img.src = row.dataset.cover;
        gsap.to(box, { autoAlpha: 1, scale: 1, duration: 0.35, ease: "back.out(1.7)", overwrite: "auto" });
      };
      const hide = () => {
        current = null;
        gsap.to(box, { autoAlpha: 0, scale: 0.85, duration: 0.25, ease: "power2.in", overwrite: "auto" });
      };

      const onMove = (event) => {
        const row = event.target.closest?.(".project-row[data-cover]");
        if (row !== current) (row ? show(row) : hide());
        if (!row) return;

        // To the right of the mouse, or to the left when there is no room.
        const width = box.offsetWidth;
        const height = box.offsetHeight;
        const right = event.clientX + width + 48 < innerWidth;
        moveX(right ? event.clientX + 32 : event.clientX - width - 32);
        moveY(Math.min(innerHeight - height - 16, Math.max(16, event.clientY - height / 2)));

        // Tilt with the speed of the mouse, then settle back.
        const speed = event.clientX - lastX;
        lastX = event.clientX;
        tilt(gsap.utils.clamp(-7, 7, speed * 0.5));
        settle?.kill();
        settle = gsap.delayedCall(0.1, () => tilt(0));
      };

      gsap.set(box, { autoAlpha: 0, scale: 0.85, transformOrigin: "50% 50%" });
      addEventListener("pointermove", onMove);
      addEventListener("scroll", hide, { passive: true }); // the row moves away from the mouse
      return () => {
        removeEventListener("pointermove", onMove);
        removeEventListener("scroll", hide);
        settle?.kill();
      };
    });

    return () => mm.revert();
  }, []);

  return createPortal(
    <div className="row-preview" ref={boxRef} aria-hidden="true">
      <img ref={imgRef} alt="" />
    </div>,
    document.body,
  );
}
