import { useEffect, useState } from "react";
import { ScrollTrigger } from "../effects/gsapSetup";
import { effects } from "../effects/settings";
import FlowDiagram from "./FlowDiagram";
import HoldToRun from "./HoldToRun";
import ProjectCard from "./ProjectCard";
import ProjectPanel from "./ProjectPanel";

export default function Projects({ items }) {
  const [filter, setFilter] = useState("All");
  const [open, setOpen] = useState(null); // { project, from: its card }, or null
  const openPanel = (project, from) => setOpen({ project, from });

  const featured = items.filter((project) => project.featured);

  // Filter buttons build themselves: "All" plus every category. Few choices, quick to pick.
  const tags = ["All", ...new Set(items.map((project) => project.category))];

  const visible = items.filter(
    (project) =>
      filter === "All" || project.category === filter,
  );

  // Filtering changes the page height, so scroll animations must re-measure.
  useEffect(() => {
    ScrollTrigger.refresh();
  }, [filter]);

  return (
    <div id="projects">
      <section className="spotlight">
        <h2>Spotlight</h2>
        {featured.map((project) => (
          <article className="project" key={project.id}>
            <div className="spotlight-intro">
              <div>
                <h3>{project.title}</h3>
                <p>{project.tagline}</p>
                <p className="meta">
                  {project.category}, {project.year}
                </p>
              </div>
              <div>
                <p>{project.highlights[0]}</p>
                <button type="button" className="button dark" onClick={(event) => openPanel(project, event.currentTarget.closest("article"))}>
                  View project
                </button>
              </div>
            </div>
            {effects.holdDemo ? (
              <HoldToRun steps={project.flow} branch={project.branch} />
            ) : (
              <FlowDiagram steps={project.flow} />
            )}
          </article>
        ))}
      </section>

      <section>
        <h2>All projects</h2>
        <div className="filters" role="group" aria-label="Filter projects">
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              className="chip"
              aria-pressed={filter === tag}
              onClick={() => setFilter(tag)}
            >
              {tag}
            </button>
          ))}
        </div>
        {visible.map((project) => (
          <ProjectCard key={project.id} project={project} onOpen={openPanel} />
        ))}
      </section>

      {open && (
        <ProjectPanel project={open.project} from={open.from} onClose={() => setOpen(null)} />
      )}
    </div>
  );
}
