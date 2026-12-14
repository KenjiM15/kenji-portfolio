import { useEffect, useState } from "react";

// Things you can play with.
const SECONDS_TO_RUN = 2.8; // how long you hold to reach the last step
const SECONDS_TO_DRAIN = 0.6; // how fast it empties if you let go early

// A simulation of an automation running. Nothing is really sent anywhere.
export default function HoldToRun({ steps }) {
  const [progress, setProgress] = useState(0); // 0 = not started, 1 = finished
  const [mode, setMode] = useState("idle"); // "idle", "hold" or "auto" (plays by itself)

  const done = progress >= 1;
  const running = mode !== "idle";
  const resting = !running && progress === 0;

  // While something is moving, nudge progress up or down on every screen refresh.
  useEffect(() => {
    if (done || resting) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const seconds = (now - last) / 1000;
      last = now;
      setProgress((value) => {
        const change = running ? seconds / SECONDS_TO_RUN : -seconds / SECONDS_TO_DRAIN;
        return Math.min(1, Math.max(0, value + change));
      });
      frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame); // cleanup: stop the loop
  }, [running, resting, done]);

  const start = (how) => {
    if (done) {
      // Pressing again after a run resets it.
      setProgress(0);
      setMode("idle");
    } else if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setProgress(1); // no animation: jump to the result
    } else {
      setMode(how);
    }
  };

  // Letting go only stops a hold, not an automatic play.
  const release = () => setMode((now) => (now === "hold" ? "idle" : now));

  // How many steps are lit, and how far the pulse is along the wire to the next one.
  const position = progress > 0 ? progress * (steps.length - 1) + 1 : 0;
  const lit = Math.floor(position);
  const wire = position - lit;

  let status = "Simulation only. Nothing is sent.";
  if (done) status = "Run complete. This was a simulation, so nothing was sent.";
  else if (lit > 0) status = `Step ${lit} of ${steps.length}: ${steps[lit - 1]}`;

  return (
    <div className={done ? "run done" : "run"}>
      <div className="run-control">
        <button
          type="button"
          className="run-button"
          onPointerDown={(event) => {
            if (event.button !== 0) return; // left click or finger only
            event.currentTarget.setPointerCapture(event.pointerId);
            start("hold");
          }}
          onPointerUp={release}
          onPointerCancel={release}
          onBlur={release}
          onContextMenu={(event) => event.preventDefault()} // no menu on a long press
          onKeyDown={(event) => {
            if (event.key !== " " && event.key !== "Enter") return;
            event.preventDefault();
            if (!event.repeat) start("hold");
          }}
          onKeyUp={(event) => {
            event.preventDefault();
            release();
          }}
          onClick={(event) => {
            // detail 0 = "clicked" by a screen reader or voice control: play it for them.
            if (event.detail === 0) start("auto");
          }}
        >
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="46" pathLength="1" style={{ strokeDashoffset: 1 - progress }} />
          </svg>
          <span>{done ? "Run again" : running ? "Running" : "Hold to run"}</span>
        </button>
        {!done && (
          <button type="button" className="run-auto" onClick={() => start("auto")}>
            Play it for me
          </button>
        )}
      </div>

      <ol className="flow" aria-label="How it works">
        {steps.map((step, index) => (
          <li
            key={step}
            className={index < lit ? "lit" : undefined}
            style={{ "--wire": index < lit ? 1 : index === lit ? wire : 0 }}
          >
            {step}
            {index === lit && lit > 0 && <span className="pulse" aria-hidden="true" />}
          </li>
        ))}
      </ol>

      <p className="run-status" aria-live="polite">
        {status}
      </p>
    </div>
  );
}
