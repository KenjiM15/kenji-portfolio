import { useEffect, useState } from "react";

// A small menu that appears once the title screen has mostly scrolled away.
export default function MiniNav({ name }) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    // IntersectionObserver tells us how much of an element is on screen,
    // without running code on every scroll.
    const observer = new IntersectionObserver(
      ([entry]) => setShown(entry.intersectionRatio < 0.35),
      { threshold: [0, 0.35, 1] },
    );
    observer.observe(document.querySelector(".hero"));
    return () => observer.disconnect(); // cleanup: stop watching
  }, []);

  return (
    <nav className={shown ? "mini-nav shown" : "mini-nav"} aria-label="Shortcuts">
      <a className="mini-name" href="#top">{name}</a>
      <a href="#projects">Projects</a>
      <a href="#contact">Contact</a>
    </nav>
  );
}
