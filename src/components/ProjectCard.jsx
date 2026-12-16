import ProjectMeta from "./ProjectMeta";

// One project in the list. "onOpen" is a function handed down by the parent.
// data-cover tells effects/RowPreview.jsx which screenshot to show when you hover over the row.
export default function ProjectCard({ project, onOpen }) {
  return (
    <article className={project.independent ? "project-row opens" : "project-row"} data-cover={project.cover}>
      {/* On phones (and with reduced motion) the screenshot sits in the row instead. */}
      {project.cover && <img className="row-thumb" src={project.cover} alt="" loading="lazy" />}
      <div>
        <h3>{project.title}</h3>
        <p>{project.tagline}</p>
      </div>
      <ProjectMeta project={project} />
      {/* Independent projects open the panel. The whole row is the button's target (see index.css). */}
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
