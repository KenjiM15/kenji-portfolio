import { useEffect } from "react";
import { calmMotionOk, gsap } from "./gsapSetup";

// Draws nothing itself. It only adds animation to what is already on the page.
export default function ScrollReveal() {
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(calmMotionOk, () => {
      // Title screen: each letter rises out of the mask, arriving a little stretched,
      // then settles (squash and stretch, follow-through). The details follow.
      gsap.from(".hero-name .letter", {
        yPercent: 110,
        scaleY: 1.35,
        duration: 1.1,
        ease: "elastic.out(1, 0.55)",
        stagger: 0.06,
      });
      gsap.from(".hero-top > *", {
        y: 48,
        autoAlpha: 0,
        duration: 0.9,
        delay: 0.25,
        ease: "expo.out",
        stagger: 0.09,
      });

      // Headings: slide up from behind an invisible edge.
      // clip-path is the mask; it opens at the same speed the heading moves.
      gsap.utils.toArray("main h2:not(.chapter-line), .contact h2").forEach((heading) => {
        gsap.fromTo(
          heading,
          { yPercent: 100, clipPath: "inset(0% -10% 100% -10%)" },
          {
            yPercent: 0,
            clipPath: "inset(-20% -10% -25% -10%)",
            duration: 1,
            ease: "expo.out",
            clearProps: "transform,clipPath",
            scrollTrigger: { trigger: heading.parentElement, start: "top 80%", once: true },
          },
        );
      });

      // Cards and timeline entries: rise into view.
      gsap.utils.toArray(".timeline li, .spotlight .project").forEach((element) => {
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
