import { useEffect, useRef, useState } from "react";
import { gsap } from "./gsapSetup";
import { finishIntro, willPlayIntro } from "./introState";

// The first-visit intro, about 1.3 seconds: a gold dot drops and lands, a dotted link draws down
// from it (the line down the page), then a gold curtain rises and lifts off the title screen.
// Any click, tap, key or scroll skips it.
export default function Intro() {
  const [show, setShow] = useState(willPlayIntro);
  const boxRef = useRef(null);

  useEffect(() => {
    if (!show) return;
    const end = () => {
      finishIntro();
      setShow(false);
    };

    const context = gsap.context(() => {
      gsap
        .timeline({ onComplete: end })
        // Falls fast, stretched; lands flat; springs back round (squash and stretch).
        .from(".intro-dot", { y: "-55vh", scaleY: 1.8, scaleX: 0.7, duration: 0.35, ease: "power2.in" })
        .to(".intro-dot", { scaleY: 0.55, scaleX: 1.5, duration: 0.08 })
        .to(".intro-dot", { scaleY: 1, scaleX: 1, duration: 0.25, ease: "back.out(3)" })
        .fromTo(
          ".intro-line",
          { clipPath: "inset(0% 0% 100% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 0.3, ease: "power1.inOut" },
          "-=0.15",
        )
        .from(".intro-curtain", { yPercent: 100, duration: 0.3, ease: "power3.in" })
        .add(finishIntro) // the name starts rising as the curtain lifts
        .to(boxRef.current, { yPercent: -100, duration: 0.4, ease: "power3.inOut" });
    }, boxRef);

    window.addEventListener("keydown", end);
    window.addEventListener("wheel", end, { passive: true });

    return () => {
      context.revert();
      window.removeEventListener("keydown", end);
      window.removeEventListener("wheel", end);
    };
  }, [show]);

  if (!show) return null;

  const skip = () => {
    finishIntro();
    setShow(false);
  };

  return (
    // A click or tap anywhere lands on this box, so it can't fall through to a link underneath.
    <div className="intro" ref={boxRef} onClick={skip}>
      <div aria-hidden="true">
        <span className="intro-dot" />
        <span className="intro-line" />
        <span className="intro-curtain" />
      </div>
      <button type="button" className="button quiet intro-skip">
        Skip
      </button>
    </div>
  );
}
