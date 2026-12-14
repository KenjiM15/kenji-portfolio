import { useEffect } from "react";
import { calmMotionOk, gsap } from "./gsapSetup";

// Draws nothing itself. It only adds animation to what is already on the page.
export default function ScrollReveal() {
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(calmMotionOk, () => {
      // Title screen: plays once, on load.
      gsap.from(".hero h1, .hero-side > *", {
        y: 48,
        autoAlpha: 0,
        duration: 0.9,
        ease: "expo.out",
        stagger: 0.09,
      });

      // Everything else: each piece plays when it scrolls into view.
      gsap.utils
        .toArray("main h2, .story p, .timeline li, .spotlight .project, .contact h2")
        .forEach((element) => {
          gsap.from(element, {
            y: 40,
            autoAlpha: 0,
            duration: 0.8,
            ease: "expo.out",
            scrollTrigger: { trigger: element, start: "top 88%", once: true },
          });
        });
    });

    return () => mm.revert(); // cleanup: puts everything back
  }, []); // [] means: run once, after the first draw

  return null;
}
