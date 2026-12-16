import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { calmMotionOk, gsap } from "./gsapSetup";

// In the project list, a screenshot of the project follows the mouse while you hover over its row.
// It lags a little behind, tilts in the direction you move and swings back (follow-through).
// Only with a mouse and when motion is welcome; phones show no screenshot in the list.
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

      let visible = false;

      const show = (row) => {
        current = row;
        visible = true;
        if (img.getAttribute("src") !== row.dataset.cover) img.src = row.dataset.cover;
        gsap.to(box, { autoAlpha: 1, scale: 1, duration: 0.35, ease: "back.out(1.7)", overwrite: "auto" });
      };
      // Hides only once: scrolling calls this many times a second, and restarting the fade
      // each time would keep it from ever finishing.
      const hide = () => {
        current = null;
        if (!visible) return;
        visible = false;
        gsap.to(box, { autoAlpha: 0, scale: 0.85, duration: 0.2, ease: "power2.out", overwrite: "auto" });
      };

      let pointer = null; // where the mouse last was, on screen
      let still = null; // the timer that waits for scrolling to stop

      // To the right of the mouse, or to the left when there is no room.
      const place = (x, y) => {
        const width = box.offsetWidth;
        const height = box.offsetHeight;
        const right = x + width + 48 < innerWidth;
        moveX(right ? x + 32 : x - width - 32);
        moveY(Math.min(innerHeight - height - 16, Math.max(16, y - height / 2)));
      };

      const onMove = (event) => {
        pointer = { x: event.clientX, y: event.clientY };
        const row = event.target.closest?.(".project-row[data-cover]");
        if (row !== current) (row ? show(row) : hide());
        if (!row) return;
        place(event.clientX, event.clientY);

        // Tilt with the speed of the mouse, then settle back.
        const speed = event.clientX - lastX;
        lastX = event.clientX;
        tilt(gsap.utils.clamp(-7, 7, speed * 0.5));
        settle?.kill();
        settle = gsap.delayedCall(0.1, () => tilt(0));
      };

      // While scrolling, the rows slide under a still mouse: hide, and once scrolling stops,
      // show the screenshot of whichever row is now under the mouse.
      // Smooth scrolling ends with a slow creep of 1 or 2 pixels at a time. That creep doesn't
      // count as scrolling: it neither hides the screenshot nor restarts the wait.
      let lastY = scrollY;
      let waiting = false; // a "show it again" is already on its way
      const onScroll = () => {
        const step = Math.abs(scrollY - lastY);
        lastY = scrollY;
        if (step <= 2 && (visible || waiting)) return;
        hide();
        still?.kill();
        waiting = true;
        still = gsap.delayedCall(0.15, () => {
          waiting = false;
          if (!pointer) return;
          const row = document.elementFromPoint(pointer.x, pointer.y)?.closest(".project-row[data-cover]");
          if (!row) return;
          gsap.set(box, { x: pointer.x + 32, y: pointer.y - box.offsetHeight / 2 }); // appear in place, not fly in
          place(pointer.x, pointer.y);
          show(row);
        });
      };

      gsap.set(box, { autoAlpha: 0, scale: 0.85, transformOrigin: "50% 50%" });
      addEventListener("pointermove", onMove);
      addEventListener("scroll", onScroll, { passive: true });
      return () => {
        removeEventListener("pointermove", onMove);
        removeEventListener("scroll", onScroll);
        settle?.kill();
        still?.kill();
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
