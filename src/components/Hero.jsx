import { lazy, Suspense, useState } from "react";
import { effects } from "../effects/settings";

// lazy: the particle code (and three.js) is downloaded only if it gets drawn.
const GoldParticles = lazy(() => import("../effects/GoldParticles"));

// Desktop with a mouse, and no request for reduced motion.
const suitsParticles =
  "(min-width: 761px) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

// The first screen: your photo fills it, your name sits on top.
export default function Hero({ profile }) {
  // Checked once, when the page first draws. Fewer than 4 processor cores counts as low-power.
  const [showParticles] = useState(
    () =>
      effects.particles &&
      window.matchMedia(suitsParticles).matches &&
      (navigator.hardwareConcurrency ?? 4) >= 4,
  );

  return (
    <header className="hero">
      <div className="hero-media">
        {/* Until there is a real photo, the silhouette placeholder is shown. */}
        <img
          src={profile.photo || "/photo-placeholder.svg"}
          alt={profile.photo ? `Portrait of ${profile.name}` : "Placeholder for your photo"}
        />
      </div>
      {/* Suspense says what to show while the code downloads: here, nothing. */}
      {showParticles && (
        <Suspense fallback={null}>
          <GoldParticles />
        </Suspense>
      )}
      <h1>{profile.name}</h1>
      <div className="hero-side">
        <p className="headline">{profile.headline}</p>
        <p className="location">{profile.location}</p>
        <div className="button-row">
          <a className="button" href="#projects">See my projects</a>
          <a className="button quiet" href="#contact">Contact me</a>
        </div>
      </div>
    </header>
  );
}
