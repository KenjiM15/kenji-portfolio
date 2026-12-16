import { useEffect, useRef, useState } from "react";
import { calmMotionOk, gsap, ScrollTrigger } from "../effects/gsapSetup";
import { effects } from "../effects/settings";
import ScenarioCanvas from "./ScenarioCanvas";

// Things you can play with.
const SECONDS_TO_RUN = 2.8; // how long you hold to reach the last step
const SECONDS_TO_DRAIN = 0.6; // how fast it empties if you let go early

// Scrolling plays the run too. On computers the scenario stays pinned while you scroll this far.
const SCROLL_LENGTH = "+=120%"; // 1.2 screens
const SCROLL_RUN = `(min-width: 761px) and (min-height: 600px) and (pointer: fine) and ${calmMotionOk}`;
// On phones the steps are a tall column, so nothing is pinned: each step lights as it scrolls
// past this line (65% of the way down the screen).
const PHONE_RUN = `(max-width: 760px) and ${calmMotionOk}`;
const PHONE_LINE = "65%";

// A simulation of an automation running. Nothing is really sent anywhere.
// Two ways to play it: hold the button, or scroll past it.
export default function HoldToRun({ steps, branch }) {
  const [progress, setProgress] = useState(0); // the button's run: 0 = not started, 1 = finished
  const [mode, setMode] = useState("idle"); // "idle", "hold" or "auto" (plays by itself)
  const [scrolled, setScrolled] = useState(0); // how far scrolling has played it, 0 to 1
  const [owner, setOwner] = useState("scroll"); // who the canvas follows: "scroll" or "button"
  const [scrollable, setScrollable] = useState(false); // is scroll-to-run on for this screen?
  const runRef = useRef(null);
  const handBack = useRef(true); // may scrolling take over again? (the button's run is over)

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
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (owner !== "button") {
      // Taking over from scrolling: the button's run starts from the beginning.
      setOwner("button");
      setProgress(reduced ? 1 : 0);
      if (!reduced) setMode(how);
    } else if (done) {
      // Pressing again after a run resets it.
      setProgress(0);
      setMode("idle");
    } else if (reduced) {
      setProgress(1); // no animation: jump to the result
    } else {
      setMode(how);
    }
  };

  // Letting go only stops a hold, not an automatic play.
  const release = () => setMode((now) => (now === "hold" ? "idle" : now));

  // Scrolling can take over again once the button's run has finished or emptied.
  useEffect(() => {
    handBack.current = done || (!running && progress === 0);
  }, [running, progress, done]);

  // Scroll-to-run: play the scenario as you scroll (pinned on computers, not on phones).
  useEffect(() => {
    if (!effects.scrollRun) return;
    const mm = gsap.matchMedia();
    const follow = (options) => {
      setScrollable(true);
      const trigger = ScrollTrigger.create({
        ...options,
        onUpdate: (self) => {
          setScrolled(self.progress);
          if (handBack.current) {
            setOwner("scroll");
            setMode("idle"); // the button's run is over
          }
        },
      });
      return () => {
        trigger.kill();
        setScrollable(false);
      };
    };
    mm.add(SCROLL_RUN, () =>
      follow({ trigger: runRef.current, start: "center center", end: SCROLL_LENGTH, pin: true }),
    );
    mm.add(PHONE_RUN, () =>
      follow({
        trigger: runRef.current.querySelector("ol"), // just the steps, not the button
        start: `top ${PHONE_LINE}`,
        end: `bottom ${PHONE_LINE}`,
      }),
    );
    return () => mm.revert();
  }, []);

  // What the canvas shows: the button's run while it's in charge, otherwise the scroll position.
  const shown = owner === "button" || !scrollable ? progress : scrolled;
  const finished = shown >= 1;

  // How many steps are lit, and how far the dot is along the link to the next one.
  const position = shown > 0 ? shown * (steps.length - 1) + 1 : 0;
  const lit = Math.floor(position);
  const wire = position - lit;

  let status = scrollable ? "Scroll to run it, or hold the button. Simulation only." : "Simulation only. Nothing is sent.";
  if (finished) status = "Run complete. This was a simulation, so nothing was sent.";
  else if (lit > 0) status = `Step ${lit} of ${steps.length}: ${steps[lit - 1]}`;

  return (
    <div className={finished ? "run done" : "run"} ref={runRef}>
      <ScenarioCanvas steps={steps} branch={branch} lit={lit} wire={wire} />

      <div className="run-bar">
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
            <circle cx="50" cy="50" r="46" pathLength="1" style={{ strokeDashoffset: 1 - shown }} />
          </svg>
          <span>{finished ? "Run again" : running ? "Running" : "Hold to run"}</span>
        </button>
        <div className="run-text">
          <p className="run-status" aria-live="polite">
            {status}
          </p>
          {!finished && (
            <button type="button" className="run-auto" onClick={() => start("auto")}>
              Play it for me
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
