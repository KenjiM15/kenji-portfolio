import { lazy, Suspense, useState } from "react";

// lazy: the particle code (and three.js) is downloaded only if it gets drawn.
const GoldParticles = lazy(() => import("./GoldParticles"));

// Decides whether this visitor gets the gold field: not if they asked for reduced
// motion, and not on very weak devices (fewer than 2 processor cores).
export default function GoldField() {
  const [show] = useState(
    () =>
      window.matchMedia("(prefers-reduced-motion: no-preference)").matches &&
      (navigator.hardwareConcurrency ?? 4) >= 2,
  );

  if (!show) return null;
  // Suspense says what to show while the code downloads: here, nothing.
  return (
    <Suspense fallback={null}>
      <GoldParticles />
    </Suspense>
  );
}
