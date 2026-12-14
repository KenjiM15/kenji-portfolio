// Draws ONE project. It doesn't know which one: it shows whatever it is handed.
export default function ProjectCard({ project }) {
  return (
    <article className="project">
      <div>
        <h3>{project.title}</h3>
        <p>{project.tagline}</p>
        <p className="meta">
          {project.category}, {project.year}
        </p>
        {/* && means "only show this if the project has a status" */}
        {project.status && <p>Status: {project.status}</p>}
        <p>Tools: {project.tools.join(", ")}</p>
        <p>Problem: {project.problem}</p>
        <p>Result: {project.result}</p>
      </div>
      <ol className="flow" aria-label="How it works">
        {project.flow.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </article>
  );
}
