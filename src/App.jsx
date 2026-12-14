import About from "./components/About";
import Contact from "./components/Contact";
import Hero from "./components/Hero";
import Projects from "./components/Projects";
import Timeline from "./components/Timeline";
import { profile } from "./data/profile";
import { projects } from "./data/projects";
import { timeline } from "./data/timeline";
import Cursor from "./effects/Cursor";
import GoldField from "./effects/GoldField";
import MagneticButtons from "./effects/MagneticButtons";
import ScrollReveal from "./effects/ScrollReveal";
import { effects } from "./effects/settings";
import TimelineLine from "./effects/TimelineLine";

// App only decides the order of the sections and what data each one gets.
export default function App() {
  return (
    <>
      {effects.particles && <GoldField />}
      <Hero profile={profile} />
      <main>
        <About profile={profile} />
        <Timeline items={timeline} />
        <Projects items={projects} />
      </main>
      <Contact links={profile.links} formId={profile.formspreeId} />

      {effects.reveals && <ScrollReveal />}
      {effects.timeline && <TimelineLine />}
      {effects.magnetic && <MagneticButtons />}
      {effects.cursor && <Cursor />}
    </>
  );
}
