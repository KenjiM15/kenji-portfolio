import { useEffect } from "react";
import { calmMotionOk, gsap } from "./gsapSetup";
import { introDone } from "./introState";

// Draws nothing itself. It only adds animation to what is already on the page.
export default function ScrollReveal() {
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(calmMotionOk, () => {
      // Title screen: each letter rises out of the mask, arriving a little stretched,
      // then settles (squash and stretch, follow-through). The details follow.
      // Both wait, hidden, until the intro lifts (no wait if there is no intro).
      const letters = gsap.from(".hero-name .letter", {
        paused: true,
        yPercent: 110,
        scaleY: 1.35,
        duration: 1.1,
        ease: "elastic.out(1, 0.55)",
        stagger: 0.06,
      });
      const details = gsap.from(".hero-top > *", {
        paused: true,
        y: 48,
        autoAlpha: 0,
        duration: 0.9,
        delay: 0.25,
        ease: "expo.out",
        stagger: 0.09,
      });
      introDone.then(() => {
        letters.play();
        details.play();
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

      // Timeline entries: rise into view.
      gsap.utils.toArray(".timeline li").forEach((element) => {
        gsap.from(element, {
          y: 40,
          autoAlpha: 0,
          duration: 0.8,
          ease: "expo.out",
          clearProps: "transform",
          scrollTrigger: { trigger: element, start: "top 88%", once: true },
        });
      });

      // The Spotlight card only fades, and never gets a transform, not even an empty one:
      // while a card has one, the run inside it (HoldToRun.jsx) can't stay pinned and slides
      // away with the page, then jumps back.
      const spotlight = document.querySelector(".spotlight .project");
      if (spotlight) {
        gsap.from(spotlight, {
          autoAlpha: 0,
          duration: 0.8,
          ease: "expo.out",
          scrollTrigger: { trigger: spotlight, start: "top 88%", once: true },
        });
      }
    });

    return () => mm.revert(); // cleanup: puts everything back
  }, []); // [] means: run once, after the first draw

  return null;
}
