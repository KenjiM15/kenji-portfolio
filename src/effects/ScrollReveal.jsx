import { useEffect } from "react";
import { calmMotionOk, gsap } from "./gsapSetup";

// Draws nothing itself. It only adds animation to what is already on the page.
export default function ScrollReveal() {
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(calmMotionOk, () => {
      // Title screen: the name rises out of its mask, then the details follow.
      gsap.from(".hero h1 .rise", { yPercent: 115, duration: 1.1, ease: "expo.out" });
      gsap.from(".hero-side > *", {
        y: 48,
        autoAlpha: 0,
        duration: 0.9,
        delay: 0.25,
        ease: "expo.out",
        stagger: 0.09,
      });

      // Headings: slide up from behind an invisible edge.
      // clip-path is the mask; it opens at the same speed the heading moves.
      gsap.utils.toArray("main h2, .contact h2").forEach((heading) => {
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
