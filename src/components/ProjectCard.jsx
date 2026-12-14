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
      {/* Independent projects open the panel. The rest show their details right here. */}
      {project.independent ? (
        <button
          type="button"
          className="row-button"
          onClick={(event) => onOpen(project, event.currentTarget.closest("article"))}
          aria-label={`View ${project.title}`}
        >
          View project
        </button>
      ) : (
        <div className="row-details">
          <ul>
            {project.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          {project.tools.length > 0 && <p>Tools: {project.tools.join(", ")}</p>}
        </div>
      )}
    </article>
  );
}
