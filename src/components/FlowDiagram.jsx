// Draws a list of steps as wired-up nodes. "active" lights up one step (or -1 for none).
export default function FlowDiagram({ steps, active = -1 }) {
  return (
    <ol className="flow" aria-label="How it works">
      {steps.map((step, index) => (
        <li
          key={step}
          className={index === active ? "active" : undefined}
          aria-current={index === active ? "step" : undefined}
          style={{ "--i": index }} // CSS uses this to stagger the entrance
        >
          {step}
        </li>
      ))}
    </ol>
  );
}
