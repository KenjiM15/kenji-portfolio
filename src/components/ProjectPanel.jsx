import { useEffect, useRef } from "react";
import FlowDiagram from "./FlowDiagram";
import MiniDemo from "./MiniDemo";

// The full-screen detail view for ONE project.
export default function ProjectPanel({ project, onClose }) {
  const dialog = useRef(null);

  // showModal() opens it on top of the page and keeps keyboard focus inside.
  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  return (
    // onClose also fires when the visitor presses Esc.
    <dialog ref={dialog} className="panel" onClose={onClose} aria-labelledby="panel-title">
      {/* method="dialog" means: submitting this form closes the dialog */}
      <form method="dialog" className="panel-bar">
        <button className="button">Close</button>
      </form>

      <h2 id="panel-title">{project.title}</h2>
      <p className="lead">{project.tagline}</p>
      <p className="meta">
        {project.category}, {project.year}
      </p>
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
            {project.demo ? (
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
          <div className="gallery">
            {project.images.map((src, index) => (
              <a key={src} href={src} target="_blank" rel="noreferrer">
                <img src={src} alt={`${project.title}, screenshot ${index + 1}`} loading="lazy" />
              </a>
            ))}
          </div>
        </>
      )}
    </dialog>
  );
}
