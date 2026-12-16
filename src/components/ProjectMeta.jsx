// The small grey line under a project: what kind of project it is, and the year.
// Uses the project's labels when it has them ("Academic · Game · Thesis"), otherwise its category.
export default function ProjectMeta({ project }) {
  const kind = (project.labels ?? [project.category]).join(" · ");
  return (
    <p className="meta">
      {kind}, {project.year}
    </p>
  );
}
