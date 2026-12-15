import { useEffect } from "react";
import { calmMotionOk, gsap } from "./gsapSetup";

// The page slides over the title screen: your photo moves slower than the page,
// so the rounded black top of the page rises over you.
export default function PageSlide() {
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(calmMotionOk, () => {
      const page = document.querySelector("main");
      page.classList.add("slides"); // draws the rounded top (see index.css)

      // The photo and gold backdrop drift down while you scroll.
      // Change 0.4 to make them lag more or less.
      const lag = () => document.querySelector(".hero").offsetHeight * 0.4;
      const whileLeaving = () => ({
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: true,
        invalidateOnRefresh: true, // recalculate if the window is resized
      });
      gsap.to(".hero-figure img", { y: lag, ease: "none", scrollTrigger: whileLeaving() });
      gsap.to(".hero-media", {
        backgroundPosition: () => `0px ${lag()}px`,
        ease: "none",
        scrollTrigger: whileLeaving(),
      });

      // The name and buttons fade out before the page reaches them.
      gsap.to(".hero-top, .hero-name", {
        autoAlpha: 0,
        ease: "none",
        scrollTrigger: { trigger: ".hero", start: "10% top", end: "65% top", scrub: true },
      });

      return () => page.classList.remove("slides");
    });

    return () => mm.revert();
  }, []);

  return null;
}
