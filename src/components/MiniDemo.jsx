import { useState } from "react";
import FlowDiagram from "./FlowDiagram";

// A click-through of the automation. It remembers which step you are on.
export default function MiniDemo({ steps }) {
  const [active, setActive] = useState(-1); // -1 means not started
  const last = steps.length - 1;

  return (
    <div className="demo">
      <p>Click through the steps. This is a walkthrough, not the live system.</p>
      <button
        type="button"
        className="button"
        onClick={() => setActive(active === last ? -1 : active + 1)}
      >
        {active === -1 ? "Start demo" : active === last ? "Start over" : "Next step"}
      </button>
      {/* aria-live: screen readers announce the text when it changes */}
      <p aria-live="polite">
        {active === -1 ? " " : `Step ${active + 1} of ${steps.length}: ${steps[active]}`}
      </p>
      <FlowDiagram steps={steps} active={active} />
    </div>
  );
}
