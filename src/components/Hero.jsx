import { useLayoutEffect, useRef } from "react";
import { effects } from "../effects/settings";
import LocalTime from "./LocalTime";

// The first screen: your photo in the middle, your name across the whole width in front of it.
// The gold field is drawn by effects/GoldField.jsx, behind the whole page.
export default function Hero({ profile }) {
  const nameRef = useName();

  return (
    <header className="hero">
      {/* Layers, bottom to top: gold backdrop, gold specks, you, your name. */}
      <div className="hero-media" />
      {profile.photo && (
        <div className="hero-figure">
          <img src={profile.photo} alt={`Portrait of ${profile.name}`} />
        </div>
      )}

      <div className="hero-top">
        <div>
          <p className="headline">{profile.headline}</p>
          <p className="location">
            {profile.location}
            {effects.localTime && <LocalTime zone={profile.timeZone} />}
          </p>
        </div>
        <div className="button-row">
          <a className="button dark" href="#projects">See my projects</a>
          <a className="button quiet" href="#contact">Contact me</a>
        </div>
      </div>

      {/* Screen readers hear the name once; each letter is a span so it can move on its own. */}
      <h1 className="hero-name" ref={nameRef} aria-label={profile.name}>
        {[...profile.name].map((letter, index) => (
          <span className="letter" aria-hidden="true" key={index}>
            {letter}
          </span>
        ))}
      </h1>
    </header>
  );
}

// Makes the name as wide as the page's content, whatever the name or screen.
function useName() {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const name = ref.current;
    const fit = () => {
      name.style.fontSize = "100px"; // measure at a known size, then scale
      const box = getComputedStyle(name.parentElement);
      const room = name.parentElement.clientWidth - parseFloat(box.paddingLeft) - parseFloat(box.paddingRight);
      const width = name.scrollWidth;
      // As wide as the content, but never taller than about half the screen, so you stay visible.
      const tallest = innerHeight * 0.5;
      if (width) name.style.fontSize = `${Math.floor(Math.min((100 * room) / width, tallest))}px`;
    };
    fit();
    document.fonts?.ready.then(fit); // fit again once the real font has loaded
    const watcher = new ResizeObserver(fit);
    watcher.observe(name.parentElement);
    return () => watcher.disconnect();
  }, []);

  return ref;
}
