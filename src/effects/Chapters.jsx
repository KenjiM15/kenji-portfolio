import { useEffect } from "react";
import { calmMotionOk, gsap, ScrollTrigger } from "./gsapSetup";

// The page in colour chapters: black, then a gold chapter, then black again.
// 1. The gold chapter grows out of a pill shape (like a Make.com module) until it fills the screen.
// 2. Its words light up one by one as you scroll.
// 3. The gold specks rest over the middle of the page, and return at the title screen and Contact.
export default function Chapters() {
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(calmMotionOk, () => {
      const chapter = document.querySelector(".chapter");

      if (chapter) {
        gsap.fromTo(
          chapter,
          { clipPath: "inset(18% 38% 18% 38% round 999px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 0px)",
            ease: "power2.inOut",
            scrollTrigger: { trigger: chapter, start: "top bottom", end: "top 15%", scrub: true },
          },
        );
        gsap.fromTo(
          ".chapter-word",
          { opacity: 0.18 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.5,
            // All lit while the chapter is still arriving, so no word looks faded once you are on it.
            scrollTrigger: { trigger: chapter, start: "top 65%", end: "top 25%", scrub: true },
          },
        );
      }

      // The gold field rests while the black middle of the page is on screen.
      const rest = (on) => document.querySelector(".gold-field")?.classList.toggle("resting", on);
      ScrollTrigger.create({
        trigger: "main",
        start: "top 50%",
        end: "bottom 50%",
        onToggle: (self) => rest(self.isActive),
      });
      return () => rest(false);
    });

    return () => mm.revert();
  }, []);

  return null;
}
