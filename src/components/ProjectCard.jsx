// One project in the list. "onOpen" is a function handed down by the parent.
export default function ProjectCard({ project, onOpen }) {
  return (
    <article className="project-row">
      <div>
        <h3>{project.title}</h3>
        <p>{project.tagline}</p>
      </div>
      <p className="meta">
        {project.category}, {project.year}
      </p>
      <button
        type="button"
        className="row-button"
        onClick={() => onOpen(project)}
        aria-label={`View ${project.title}`}
      >
        View project
      </button>
    </article>
  );
}
