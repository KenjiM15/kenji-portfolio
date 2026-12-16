import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { calmMotionOk, gsap } from "../effects/gsapSetup";

const SECONDS_PER_STEP = 1.8; // how long Play stays on each step

// A made-up record running through a project's flow, one step at a time.
// The card at the top shows the record; each step adds or changes something on it.
// steps: the flow's step names. sample: { title, steps: [{ note, set }] }, one entry per step.
export default function SampleRun({ steps, sample }) {
  const [active, setActive] = useState(-1); // -1 = not started
  const [playing, setPlaying] = useState(false);
  const last = steps.length - 1;
  const cardRef = useRef(null);
  const runRef = useRef(null);

  // Starting a run glides the card to the top of the panel once, so the card can grow and
  // every step's description stays on screen without the viewer scrolling.
  const bringIntoView = () => {
    const run = runRef.current;
    if (!run || run.getBoundingClientRect().top < innerHeight * 0.3) return; // already high enough
    const calm = matchMedia(calmMotionOk).matches;
    run.scrollIntoView({ behavior: calm ? "smooth" : "auto", block: "start" });
  };

  // Play: move on one step every few seconds, and stop at the end.
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(
      () => {
        const next = active + 1;
        setActive(next);
        if (next >= last) setPlaying(false); // reached the end
      },
      active === -1 ? 0 : SECONDS_PER_STEP * 1000,
    );
    return () => clearTimeout(timer); // cleanup: cancel the timer if anything changes first
  }, [playing, active, last]);

  // The card so far: every field set up to the current step, the newest values winning.
  const fields = {};
  const changed = new Set(Object.keys(sample.steps[active]?.set ?? {}));
  sample.steps
    .slice(0, active + 1)
    .forEach((entry) => Object.assign(fields, entry.set));

  // Each time the step changes, the card gives a small hop and the new rows slide in.
  useLayoutEffect(() => {
    const card = cardRef.current;
    if (active < 0 || !card || !matchMedia(calmMotionOk).matches) return;
    const context = gsap.context(() => {
      gsap.fromTo(
        card,
        { y: -6 },
        { y: 0, duration: 0.5, ease: "back.out(3)" },
      );
      gsap.from(card.querySelectorAll(".changed"), {
        x: -12,
        autoAlpha: 0,
        duration: 0.4,
        stagger: 0.06,
        ease: "power3.out",
      });
    });
    return () => context.revert();
  }, [active]);

  const play = () => {
    bringIntoView();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setActive(last); // no animation: jump to the finished card
      return;
    }
    if (active >= last) setActive(-1); // finished: run it again from the start
    setPlaying(true);
  };

  const jump = (index) => {
    bringIntoView();
    setPlaying(false);
    setActive(index);
  };

  const done = active === last;
  let status = "Sample data only. Nothing is sent.";
  if (done) status = "Run complete. This was a simulation with sample data.";
  else if (active >= 0)
    status = `Step ${active + 1} of ${steps.length}: ${steps[active]}`;

  return (
    <div className="sample-run" ref={runRef}>
      {/* The card, its controls and what the current step does stay in view while the steps scroll past. */}
      <div className="sample-top">
        <div className="sample-card" ref={cardRef}>
          <p className="sample-title">
            {sample.title}
            <span className={done ? "sample-state done" : "sample-state"}>
              {done
                ? "Done"
                : active >= 0
                  ? `Step ${active + 1}/${steps.length}`
                  : "Waiting"}
            </span>
          </p>
          {active < 0 ? (
            <p className="sample-empty">
              Press Play, or pick a step, to run this sample through the system.
            </p>
          ) : (
            <dl>
              {Object.entries(fields).map(([name, value]) => (
                <div
                  key={name}
                  className={changed.has(name) ? "changed" : undefined}
                >
                  <dt>{name}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        <div className="sample-controls">
          <button
            type="button"
            className="button"
            onClick={playing ? () => setPlaying(false) : play}
          >
            {playing
              ? "Pause"
              : done
                ? "Run again"
                : active >= 0
                  ? "Continue"
                  : "Play"}
          </button>
          {/* aria-live: screen readers announce the text when it changes */}
          <div className="sample-status" aria-live="polite">
            <p>{status}</p>
            {/* What the current step does, kept up here with the card so it never scrolls away. */}
            {active >= 0 && !done && <p className="sample-note">{sample.steps[active].note}</p>}
          </div>
        </div>
      </div>

      {/* The steps, like modules joined by dotted links. Each one can be picked. */}
      <ol className="sample-steps">
        {steps.map((name, index) => {
          const state =
            index < active ? "done" : index === active ? "now" : "later";
          return (
            <li key={name} className={state}>
              <button
                type="button"
                onClick={() => jump(index)}
                aria-current={state === "now" ? "step" : undefined}
              >
                <span className="sample-ring" aria-hidden="true" />
                <span className="sample-step-name">{name}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
