import { Fragment, useEffect, useState } from "react";
import { ScrollTrigger } from "../effects/gsapSetup";
import { effects } from "../effects/settings";
import FlowDiagram from "./FlowDiagram";
import HoldToRun from "./HoldToRun";
import ListBreak from "./ListBreak";
import ProjectCard from "./ProjectCard";
import ProjectMeta from "./ProjectMeta";
import ProjectPanel from "./ProjectPanel";

export default function Projects({ items, titles }) {
  const [filter, setFilter] = useState("All");
  const [open, setOpen] = useState(null); // { project, from: its card }, or null
  const openPanel = (project, from) => setOpen({ project, from });

  const featured = items.filter((project) => project.featured);
  const worded = items.filter((project) => project.word); // the big gold line

  // Filter buttons build themselves: "All", every category, then any extra label (like "Thesis").
  // A Set keeps each name once, so "Academic" isn't repeated.
  const tags = [
    "All",
    ...new Set([...items.map((project) => project.category), ...items.flatMap((project) => project.labels ?? [])]),
  ];

  // A project shows under its category, and under any of its labels (Finger Quest is a Game and Academic).
  const visible = items.filter(
    (project) =>
      filter === "All" || project.category === filter || project.labels?.includes(filter),
  );

  // Filtering changes the page height, so scroll animations must re-measure.
  useEffect(() => {
    ScrollTrigger.refresh();
  }, [filter]);

  return (
    <div id="projects">
      {worded.length > 0 && (
        // One gold chapter: the big line, then the Spotlight. Each word opens its project.
        <section className="chapter">
          {/* The instruction comes first, so it is read before the words. */}
          <p className="chapter-note">
            {titles.chapter}{" "}
            <span className="hint-click">{titles.chapterHint.click}</span>
            <span className="hint-tap">{titles.chapterHint.tap}</span>
          </p>
          <h2 className="chapter-line">
            {worded.map((project, index) => (
              <Fragment key={project.id}>
                <button
                  type="button"
                  className="chapter-word"
                  onClick={(event) => openPanel(project, event.currentTarget)}
                  aria-label={`${project.word}: open ${project.title}`}
                >
                  {/* One string, so the dotted underline is drawn in one piece. */}
                  {`${project.word}.`}
                  {/* Signs that this is a link: a "Click me" tag on the first word, a small
                      arrow on the others, and on phones the project's name. */}
                  {index === 0 ? (
                    <span className="chapter-tag" aria-hidden="true">
                      <span className="hint-click">Click me</span>
                      <span className="hint-tap">Tap me</span>
                    </span>
                  ) : (
                    <svg className="chapter-arrow" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M7 17 17 7M8 7h9v9" />
                    </svg>
                  )}
                  <span className="chapter-for" aria-hidden="true">{project.title}</span>
                </button>{" "}
              </Fragment>
            ))}
          </h2>
        </section>
      )}

      <section className="spotlight">
        <h2>{titles.spotlight}</h2>
        {featured.map((project) => (
          <article className="project" key={project.id}>
            <div className="spotlight-intro">
              <div>
                <h3>{project.title}</h3>
                <p>{project.tagline}</p>
                <ProjectMeta project={project} />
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
        <h2>{titles.projects}</h2>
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
        {visible.map((project, index) => (
          <Fragment key={project.id}>
            {/* Where your own projects end and school ones begin (only when both are showing). */}
            {!project.independent && visible[index - 1]?.independent && (
              <ListBreak label={titles.schoolProjects} />
            )}
            <ProjectCard project={project} onOpen={openPanel} />
          </Fragment>
        ))}
      </section>

      {open && (
        <ProjectPanel project={open.project} from={open.from} onClose={() => setOpen(null)} />
      )}
    </div>
  );
}
