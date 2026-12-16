import { useEffect, useRef, useState } from "react";
import { gsap } from "./gsapSetup";
import { finishIntro, willPlayIntro } from "./introState";

// The steps of the little scenario the intro runs. Wording is Kenji's call.
const steps = (name) => ["Visitor arrives", `Load ${name}'s work`, "Show portfolio"];

// The intro, about 2.7 seconds, on every load. A tiny Make-style scenario runs:
// 1. three round modules pop in, joined by dotted arcs,
// 2. a gold dot runs from module to module, lighting each one and turning its link solid,
// 3. the last module bursts open until the whole screen is gold,
// 4. the gold fades into the title screen while the real name rises (no copy of the name here).
// Skip, or any click, tap, key or scroll, ends it at once.
export default function Intro({ name }) {
  const [show, setShow] = useState(willPlayIntro);
  const boxRef = useRef(null);
  const skipRef = useRef(null); // ends the intro early; set while it plays

  useEffect(() => {
    if (!show) return;
    // A reload starts at the top, where the title screen is. Drop any #section from the
    // address too, so the page doesn't then jump away from the title screen.
    history.scrollRestoration = "manual";
    if (window.location.hash) history.replaceState(null, "", window.location.pathname + window.location.search);
    window.scrollTo(0, 0);

    let finished = false;
    const end = () => {
      if (finished) return;
      finished = true;
      finishIntro();
      setShow(false);
    };
    skipRef.current = end;

    const context = gsap.context(() => {
      const box = boxRef.current;
      const modules = gsap.utils.toArray(".intro-module");
      const labels = gsap.utils.toArray(".intro-label");
      const links = gsap.utils.toArray(".intro-link");
      const trails = gsap.utils.toArray(".intro-trail");
      const dot = box.querySelector(".intro-dot");
      const burst = box.querySelector(".intro-burst");
      const gold = getComputedStyle(document.documentElement).getPropertyValue("--gold").trim();

      // Where each module's middle is on screen.
      const centres = modules.map((module) => {
        const r = module.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });

      // An arched link between two modules, like the links in a Make scenario.
      [...links, ...trails].forEach((path, index) => {
        const a = centres[index % links.length];
        const b = centres[(index % links.length) + 1];
        const lift = (b.x - a.x) * 0.3;
        path.setAttribute("d", `M ${a.x} ${a.y} C ${a.x + lift} ${a.y - lift}, ${b.x - lift} ${b.y - lift}, ${b.x} ${b.y}`);
      });

      // Light a module: it fills with gold and bounces.
      const light = (index) =>
        gsap
          .timeline()
          .to(modules[index], { backgroundColor: gold, duration: 0.12 })
          .fromTo(modules[index], { scale: 1.3 }, { scale: 1, duration: 0.5, ease: "elastic.out(1, 0.4)" }, "<");

      // The dot runs along a link; the part it has passed turns solid gold.
      const run = (index) => {
        const path = links[index];
        const length = path.getTotalLength();
        const along = { p: 0 };
        return gsap.to(along, {
          p: 1,
          duration: 0.42,
          ease: "power1.inOut",
          onUpdate: () => {
            const point = path.getPointAtLength(along.p * length);
            gsap.set(dot, { attr: { cx: point.x, cy: point.y } });
            trails[index].style.strokeDashoffset = 1 - along.p;
          },
        });
      };

      // The last module grows until gold covers the whole screen.
      const last = centres[centres.length - 1];
      const cover = Math.hypot(Math.max(last.x, innerWidth - last.x), Math.max(last.y, innerHeight - last.y));
      const radius = modules[modules.length - 1].offsetWidth / 2;

      gsap
        .timeline({ onComplete: end })
        // 1. Modules pop in, labels and links follow.
        .from(modules, { scale: 0, duration: 0.4, ease: "back.out(2.2)", stagger: 0.1 })
        .from(labels, { autoAlpha: 0, y: 12, duration: 0.35, ease: "power2.out", stagger: 0.1 }, "<0.1")
        .from(links, { autoAlpha: 0, duration: 0.3 }, "<0.1")
        // 2. The run: trigger fires, the dot travels, each module lights as it arrives.
        .add(light(0), "+=0.05")
        .set(dot, { autoAlpha: 1, attr: { cx: centres[0].x, cy: centres[0].y } }, "<")
        .add(run(0), "<0.1")
        .add(light(1))
        .add(run(1), "<0.1")
        .add(light(2))
        .set(dot, { autoAlpha: 0 }, "<")
        // 3. The burst.
        .set(burst, { autoAlpha: 1 }, "<0.15")
        .fromTo(
          burst,
          { clipPath: `circle(${radius}px at ${last.x}px ${last.y}px)` },
          { clipPath: `circle(${cover}px at ${last.x}px ${last.y}px)`, duration: 0.55, ease: "power3.in" },
          "<",
        )
        // 4. The name starts rising, and the gold fades into the title screen behind it.
        .add(() => finishIntro())
        .to(box, { autoAlpha: 0, duration: 0.5, ease: "power1.inOut" });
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

  return (
    // A click or tap anywhere lands on this box, so it can't fall through to a link underneath.
    <div className="intro" ref={boxRef} onClick={() => skipRef.current?.()}>
      <svg className="intro-links" aria-hidden="true" focusable="false">
        {[0, 1].map((index) => (
          <g key={index}>
            <path className="intro-link" />
            <path className="intro-trail" pathLength="1" />
          </g>
        ))}
        <circle className="intro-dot" r="9" />
      </svg>
      <ol className="intro-flow" aria-hidden="true">
        {steps(name).map((step) => (
          <li key={step}>
            <span className="intro-module" />
            <span className="intro-label">{step}</span>
          </li>
        ))}
      </ol>
      <div className="intro-burst" />
      <button type="button" className="button quiet intro-skip">
        Skip
      </button>
    </div>
  );
}
