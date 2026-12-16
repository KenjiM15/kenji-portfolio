import { useEffect, useRef, useState } from "react";
import { gsap } from "./gsapSetup";
import { finishIntro, willPlayIntro } from "./introState";

// The intro, about 2.7 seconds, on every load:
// 1. a gold dot drops and lands (squash and stretch),
// 2. it splits into one dot per letter, joined by a dotted link, like a small scenario,
// 3. each dot pops into a letter of the name,
// 4. the name grows and lands exactly on the big name of the title screen, as the black fades away.
// Skip, or any click, tap, key or scroll, ends it at once.
export default function Intro({ name }) {
  const [show, setShow] = useState(willPlayIntro);
  const boxRef = useRef(null);
  const skipRef = useRef(null); // ends the intro early; set while it plays

  useEffect(() => {
    if (!show) return;
    // A reload starts at the top, where the title screen's name is. Drop any #section from
    // the address too, so the page doesn't then jump away from the title screen.
    history.scrollRestoration = "manual";
    if (window.location.hash) history.replaceState(null, "", window.location.pathname + window.location.search);
    window.scrollTo(0, 0);

    let finished = false;
    const end = (how) => {
      if (finished) return;
      finished = true;
      finishIntro(how);
      setShow(false);
    };
    const skip = () => end();
    skipRef.current = skip;

    const context = gsap.context(() => {
      const cells = gsap.utils.toArray(".intro-cell");
      const dots = gsap.utils.toArray(".intro-dot");
      const letters = gsap.utils.toArray(".intro-letter");
      const row = document.querySelector(".intro-name");
      const target = document.querySelector(".hero-name");
      const textColor = getComputedStyle(document.documentElement).getPropertyValue("--text").trim();

      // Where each dot has to start so they all sit together over the middle letter.
      const centre = (cell) => cell.offsetLeft + cell.offsetWidth / 2;
      const middle = centre(cells[Math.floor(cells.length / 2)]);
      gsap.set(dots, { x: (i) => middle - centre(cells[i]) });

      gsap
        .timeline({ onComplete: () => end("landed") })
        // 1. One dot (all of them, stacked) falls fast, stretched; lands flat; springs back round.
        .from(dots, { y: "-60vh", scaleY: 1.8, scaleX: 0.7, duration: 0.4, ease: "power2.in" })
        .to(dots, { scaleY: 0.55, scaleX: 1.5, duration: 0.08 })
        .to(dots, { scaleY: 1, scaleX: 1, duration: 0.22, ease: "back.out(3)" })
        // 2. It splits: each dot slides to its letter while the dotted link draws outwards.
        .to(dots, { x: 0, duration: 0.5, ease: "back.out(1.4)" }, "+=0.05")
        .fromTo(
          ".intro-link",
          { clipPath: "inset(0% 50% 0% 50%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 0.5, ease: "power2.out" },
          "<",
        )
        // 3. Each dot pops into its letter.
        .to(dots, { scale: 0, duration: 0.2, ease: "power2.in", stagger: 0.08 }, "+=0.05")
        .from(letters, { scale: 0, yPercent: 30, duration: 0.45, ease: "back.out(2.2)", stagger: 0.08 }, "<0.12")
        .to(".intro-link", { autoAlpha: 0, duration: 0.3 }, "<0.2")
        // 4. The name grows onto the title screen's name, and the black fades to show the page.
        // It grows its real font size (not a zoom), so its letters end up laid out exactly like
        // the big name's. First pin it where it is, in pixels, so it can travel from there.
        .add(() => {
          const here = row.getBoundingClientRect();
          gsap.set(row, { left: here.left, top: here.top, margin: 0 });
        }, "+=0.15")
        .to(row, {
          left: () => target.getBoundingClientRect().left,
          top: () => target.getBoundingClientRect().top,
          fontSize: () => getComputedStyle(target).fontSize,
          color: textColor,
          duration: 0.75,
          ease: "power3.inOut",
        })
        .to(boxRef.current, { backgroundColor: "rgba(0, 0, 0, 0)", duration: 0.6, ease: "power2.inOut" }, "<0.1");
    }, boxRef);

    window.addEventListener("keydown", skip);
    window.addEventListener("wheel", skip, { passive: true });

    return () => {
      context.revert();
      window.removeEventListener("keydown", skip);
      window.removeEventListener("wheel", skip);
    };
  }, [show]);

  if (!show) return null;

  return (
    // A click or tap anywhere lands on this box, so it can't fall through to a link underneath.
    <div className="intro" ref={boxRef} onClick={() => skipRef.current?.()}>
      <div className="intro-name" aria-hidden="true">
        <span className="intro-link" />
        {[...name].map((letter, index) => (
          <span className="intro-cell" key={index}>
            <span className="intro-dot" />
            <span className="intro-letter">{letter}</span>
          </span>
        ))}
      </div>
      <button type="button" className="button quiet intro-skip">
        Skip
      </button>
    </div>
  );
}
