import ProjectCard from "./ProjectCard";

export default function Projects({ items }) {
  const featured = items.filter((project) => project.featured);

  return (
    <section id="projects">
      <h2>Spotlight</h2>
      {featured.map((project) => (
        <ProjectCard key={project.id} project={project} />
      ))}

      {/* Filter buttons and the full-screen detail panel arrive in Stage 6. */}
      <h2>All projects</h2>
      {items.map((project) => (
        <ProjectCard key={project.id} project={project} />
      ))}
    </section>
  );
}
