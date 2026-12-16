import About from "./components/About";
import Contact from "./components/Contact";
import Hero from "./components/Hero";
import MiniNav from "./components/MiniNav";
import Projects from "./components/Projects";
import Timeline from "./components/Timeline";
import { profile } from "./data/profile";
import { projects } from "./data/projects";
import { timeline } from "./data/timeline";
import Chapters from "./effects/Chapters";
import Cursor from "./effects/Cursor";
import GoldField from "./effects/GoldField";
import HeroDepth from "./effects/HeroDepth";
import Intro from "./effects/Intro";
import MagneticButtons from "./effects/MagneticButtons";
import PageSlide from "./effects/PageSlide";
import RowPreview from "./effects/RowPreview";
import ScrollReveal from "./effects/ScrollReveal";
import ScrollStretch from "./effects/ScrollStretch";
import SmoothScroll from "./effects/SmoothScroll";
import Spine from "./effects/Spine";
import { effects } from "./effects/settings";
import WordLight from "./effects/WordLight";
import useJumpToHash from "./useJumpToHash";

// App only decides the order of the sections and what data each one gets.
export default function App() {
  useJumpToHash(); // links like /#contact open at that section

  return (
    <>
      {effects.intro && <Intro name={profile.name} />}
      {effects.particles && <GoldField />}
      {effects.miniNav && <MiniNav name={profile.name} />}
      <Hero profile={profile} />
      <main>
        <About profile={profile} title={profile.titles.about} />
        <Timeline items={timeline} title={profile.titles.story} />
        <Projects items={projects} titles={profile.titles} />
      </main>
      <Contact links={profile.links} resume={profile.resume} formId={profile.formspreeId} title={profile.titles.contact} />

      {effects.smoothScroll && <SmoothScroll />}
      {effects.reveals && <ScrollReveal />}
      {effects.words && <WordLight />}
      {effects.pageSlide && <PageSlide />}
      {effects.magnetic && <MagneticButtons />}
      {effects.cursor && <Cursor />}
      {effects.heroDepth && <HeroDepth />}
      {effects.spine && <Spine />}
      {effects.rowPreview && <RowPreview />}
      {effects.chapters && <Chapters />}
      {effects.scrollStretch && <ScrollStretch />}
    </>
  );
}
