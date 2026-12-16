import { useEffect, useRef, useState } from "react";
import { gsap } from "./gsapSetup";
import { finishIntro, willPlayIntro } from "./introState";
import { COVERED, createScene } from "./introScene";

// The steps of the little scenario the intro runs. Wording is Kenji's call.
const steps = (name) => ["Visitor arrives", `Load ${name}'s work`, "Show portfolio"];

// The intro, about 4 seconds, on every load: a Make-style canvas where the visitor runs
// through Kenji's scenario and the last module bursts into the gold title screen.
// The drawing itself is in introScene.js; this component runs the clock, hands over to the
// title screen, and ends it early on Skip, or any click, tap, key or scroll.
export default function Intro({ name }) {
  const [show, setShow] = useState(willPlayIntro);
  const boxRef = useRef(null);
  const canvasRef = useRef(null);
  const skipRef = useRef(null); // ends the intro early; set while it plays

  useEffect(() => {
    if (!show) return;
    // A reload starts at the top, where the title screen is. Drop any #section from the
    // address too, so the page doesn't then jump away from the title screen.
    history.scrollRestoration = "manual";
    if (window.location.hash) history.replaceState(null, "", window.location.pathname + window.location.search);
    window.scrollTo(0, 0);

    const box = boxRef.current;
    const css = getComputedStyle(document.documentElement);
    const scene = createScene(canvasRef.current, {
      labels: steps(name),
      gold: css.getPropertyValue("--gold").trim() || "#ffc53d",
      text: css.getPropertyValue("--text").trim() || "#f4f1ea",
    });

    let frame = 0;
    let finished = false;
    let handedOver = false;
    const end = () => {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(frame);
      finishIntro();
      setShow(false);
    };
    skipRef.current = end;

    // The clock: draw a frame; once gold covers the screen, start the name rising and
    // fade the gold away into the title screen.
    let start = null;
    const tick = (now) => {
      if (start === null) start = now;
      const t = (now - start) / 1000;
      if (t < COVERED) {
        scene.draw(t);
        frame = requestAnimationFrame(tick);
        return;
      }
      scene.draw(COVERED);
      if (!handedOver) {
        handedOver = true;
        finishIntro();
        gsap.to(box, { autoAlpha: 0, duration: 0.5, ease: "power1.inOut", onComplete: end });
      }
    };
    frame = requestAnimationFrame(tick);

    // The grid reacts to the mouse (computers only).
    const onMove = (event) => scene.pointer(event.clientX, event.clientY);
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (finePointer) window.addEventListener("pointermove", onMove);
    window.addEventListener("resize", scene.resize);
    window.addEventListener("keydown", end);
    window.addEventListener("wheel", end, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      gsap.killTweensOf(box);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", scene.resize);
      window.removeEventListener("keydown", end);
      window.removeEventListener("wheel", end);
    };
  }, [show, name]);

  if (!show) return null;

  return (
    // A click or tap anywhere lands on this box, so it can't fall through to a link underneath.
    <div className="intro" ref={boxRef} onClick={() => skipRef.current?.()}>
      <canvas className="intro-canvas" ref={canvasRef} aria-hidden="true" />
      <button type="button" className="button quiet intro-skip">
        Skip
      </button>
    </div>
  );
}
