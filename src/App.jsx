import About from "./components/About";
import Contact from "./components/Contact";
import Hero from "./components/Hero";
import Projects from "./components/Projects";
import Timeline from "./components/Timeline";
import { profile } from "./data/profile";
import { projects } from "./data/projects";
import { timeline } from "./data/timeline";

// App only decides the order of the sections and what data each one gets.
export default function App() {
  return (
    <>
      <Hero profile={profile} />
      <main>
        <About profile={profile} />
        <Timeline items={timeline} />
        <Projects items={projects} />
      </main>
      <Contact links={profile.links} />
    </>
  );
}
