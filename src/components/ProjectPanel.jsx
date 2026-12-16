import { useEffect, useRef } from "react";
import { calmMotionOk, gsap } from "../effects/gsapSetup";
import { pauseScroll, resumeScroll } from "../effects/scrollControl";
import { effects } from "../effects/settings";
import FlowDiagram from "./FlowDiagram";
import Gallery from "./Gallery";
import MiniDemo from "./MiniDemo";
import ProjectMeta from "./ProjectMeta";
import SampleRun from "./SampleRun";

// The shape of the card you clicked, written as "how much to cut off each side" of the screen.
const cardShape = (card) => {
  const box = card.getBoundingClientRect();
  const clamp = (value) => Math.max(0, value);
  const top = clamp(box.top);
  const right = clamp(window.innerWidth - box.right);
  const bottom = clamp(window.innerHeight - box.bottom);
  const left = clamp(box.left);
  return `inset(${top}px ${right}px ${bottom}px ${left}px round 32px)`;
};
const FULL_SCREEN = "inset(0px 0px 0px 0px round 0px)";

const shouldAnimate = () => effects.panelGrow && window.matchMedia(calmMotionOk).matches;

// The full-screen detail view for ONE project. "from" is the card it grows out of.
export default function ProjectPanel({ project, from, onClose }) {
  const dialog = useRef(null);
  const closing = useRef(false);

  // The page behind must not glide while the panel is open.
  useEffect(() => {
    pauseScroll();
    return resumeScroll;
  }, []);

  // showModal() opens it on top of the page and keeps keyboard focus inside.
  useEffect(() => {
    const panel = dialog.current;
    if (!panel.open) panel.showModal();
    if (!shouldAnimate()) return;

    const context = gsap.context(() => {
      gsap.fromTo(
        panel,
        { clipPath: cardShape(from) },
        { clipPath: FULL_SCREEN, duration: 0.6, ease: "power3.inOut", clearProps: "clipPath" },
      );
      // The contents arrive one after another, once there is room for them.
      gsap.from(panel.querySelectorAll(":scope > :not(.panel-bar)"), {
        y: 32,
        autoAlpha: 0,
        duration: 0.6,
        delay: 0.3,
        stagger: 0.06,
        ease: "expo.out",
      });
    });
    return () => context.revert();
  }, [from]);

  // Shrink back into the card, then really close.
  const close = (event) => {
    event.preventDefault();
    const panel = dialog.current;
    if (!shouldAnimate()) return panel.close();
    if (closing.current) return;
    closing.current = true;
    panel.classList.add("closing"); // fades the dimmed background (see index.css)
    gsap.fromTo(
      panel,
      { clipPath: FULL_SCREEN },
      {
        clipPath: cardShape(from),
        opacity: 0,
        duration: 0.45,
        ease: "power3.inOut",
        onComplete: () => panel.close(),
      },
    );
  };

  return (
    // onCancel is the Esc key. onClose runs after the dialog has closed.
    <dialog
      ref={dialog}
      className="panel"
      data-lenis-prevent // the panel scrolls the normal way, on its own
      // Only its own Esc and closing count, not those of the screenshot viewer inside it.
      onCancel={(event) => event.target === event.currentTarget && close(event)}
      onClose={(event) => event.target === event.currentTarget && onClose()}
      aria-labelledby="panel-title"
    >
      <form className="panel-bar" onSubmit={close}>
        <button className="button">Close</button>
      </form>

      <h2 id="panel-title">{project.title}</h2>
      <p className="lead">{project.tagline}</p>
      {/* Who it was for: kept out of the list, so it's a small reveal once the project is open. */}
      {project.client && <p className="client">{project.client}</p>}
      <ProjectMeta project={project} />
      {project.status && <p>Status: {project.status}</p>}

      <div className="panel-columns">
        <div>
          <h3>What it does</h3>
          <ul>
            {project.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          {project.problem && (
            <>
              <h3>The problem</h3>
              <p>{project.problem}</p>
            </>
          )}
          {project.result && (
            <>
              <h3>The result</h3>
              <p>{project.result}</p>
            </>
          )}
          {project.tools.length > 0 && (
            <>
              <h3>Tools</h3>
              <p>{project.tools.join(", ")}</p>
            </>
          )}
        </div>

        {project.flow.length > 0 && (
          <div>
            <h3>How it works</h3>
            {/* A sample record running through the steps if the project has one,
                else the simpler click-through, else just the diagram. */}
            {project.sample ? (
              <SampleRun steps={project.flow} sample={project.sample} />
            ) : project.demo ? (
              <MiniDemo steps={project.flow} />
            ) : (
              <FlowDiagram steps={project.flow} />
            )}
          </div>
        )}
      </div>

      {project.images.length > 0 && (
        <>
          <h3>Screenshots</h3>
          {project.imageNote && <p>{project.imageNote}</p>}
          <Gallery images={project.images} title={project.title} />
        </>
      )}
    </dialog>
  );
}
