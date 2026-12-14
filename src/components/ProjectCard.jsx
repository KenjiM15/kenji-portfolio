// Draws ONE project. It doesn't know which one: it shows whatever it is handed.
export default function ProjectCard({ project }) {
  return (
    <article>
      <h3>{project.title}</h3>
      <p>{project.tagline}</p>
      <p>
        {project.year} · {project.category}
      </p>
      {/* && means "only show this if the project has a status" */}
      {project.status && <p>Status: {project.status}</p>}
      <p>Tools: {project.tools.join(", ")}</p>
      <p>Problem: {project.problem}</p>
      <p>Result: {project.result}</p>
      <ol>
        {project.flow.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </article>
  );
}
