import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { calmMotionOk, gsap } from "./gsapSetup";

// The scenario spine: a gold dotted line down the left margin, like the links between modules in Make.com.
// Each section heading gets a round module. A gold dot follows your scroll along the line,
// stretches when it moves fast, and each module squashes and fills when the dot reaches it.
// Purely decorative: screen readers skip it and it never takes a click.

const SAMPLES = 400; // points measured along the line, used to place the dot quickly

export default function Spine() {
  const [shape, setShape] = useState(null); // where everything goes, measured from the page
  const svgRef = useRef(null);
  const calm = useCalm();

  // Measure the page: margin, headings, gold sections. Runs again whenever the page changes size.
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setShape(measurePage()));
    };
    measure();
    document.fonts?.ready.then(measure);
    const watcher = new ResizeObserver(measure);
    watcher.observe(document.body);
    addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      watcher.disconnect();
      removeEventListener("resize", measure);
    };
  }, []);

  // Move the dot. Only when motion is welcome.
  useDot(svgRef, shape, calm);

  if (!shape) return null;
  return createPortal(
    <svg
      ref={svgRef}
      className="spine"
      width={shape.width}
      height={shape.height}
      viewBox={`0 0 ${shape.width} ${shape.height}`}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {/* Over the gold Spotlight a gold line would vanish, so a black copy is shown there. */}
        <clipPath id="spine-on-gold">
          {shape.gold.map((band, index) => (
            <rect key={index} x="0" y={band.top} width={shape.width} height={band.height} />
          ))}
        </clipPath>
      </defs>
      <Art shape={shape} calm={calm} copy="gold" />
      <g clipPath="url(#spine-on-gold)">
        <Art shape={shape} calm={calm} copy="black" />
      </g>
    </svg>,
    document.body,
  );
}

// One full drawing of the spine. It is drawn twice (gold, and black over gold sections),
// so every moving part is found with querySelectorAll and moved in both copies.
function Art({ shape, calm, copy }) {
  const { x, path, nodes, small } = shape;
  const ring = small ? 6 : 9;
  return (
    <g className={`spine-art ${copy}`}>
      <path className="spine-line" d={path} />
      {calm && (
        <>
          <clipPath id={`spine-done-${copy}`}>
            <rect className="spine-done" x="0" y="0" width={shape.width} height="0" />
          </clipPath>
          <path className="spine-line done" d={path} clipPath={`url(#spine-done-${copy})`} />
        </>
      )}
      {nodes.map((y, index) => (
        <g className="spine-node" data-index={index} key={index} transform={`translate(${x} ${y})`}>
          <circle className="ring" r={ring} />
          {index === 0 && <Trigger ring={ring} />}
        </g>
      ))}
      {calm && (
        <g className="spine-dot" transform={`translate(${x} ${nodes[0] ?? 0})`}>
          <circle r={small ? 4 : 5} />
        </g>
      )}
    </g>
  );
}

// The small lightning-bolt badge Make.com puts on a scenario's first module (its trigger).
function Trigger({ ring }) {
  const s = ring / 9; // drawn for a 9 px ring, scaled for phones
  return (
    <g className="trigger" transform={`translate(${ring * 0.85} ${-ring * 0.85}) scale(${s})`}>
      <circle r="6.5" />
      <path d="M1 -4.2 L-2.6 0.8 H-0.2 L-1 4.2 L2.6 -0.8 H0.2 Z" />
    </g>
  );
}

// Reads the page and returns everything the drawing needs, in page coordinates.
function measurePage() {
  const hero = document.querySelector(".hero");
  const main = document.querySelector("main");
  if (!hero || !main) return null;

  const edge = parseFloat(getComputedStyle(hero).paddingLeft); // the page's side margin
  const small = innerWidth <= 760;
  const x = Math.round(edge / 2);
  const bend = small ? 5 : 14; // how far the line curves out between modules

  const headings = [...document.querySelectorAll("main h2, .contact h2")].filter((h) => h.offsetParent);
  const nodes = headings.map((h) => Math.round(pageTop(h) + h.offsetHeight / 2));
  if (nodes.length === 0) return null;

  const start = pageTop(main) + 24;
  const points = [start, ...nodes];
  let path = `M ${x} ${start}`;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const side = i % 2 ? bend : -bend; // alternate sides, so the dot moves in gentle arcs
    path += ` C ${x + side} ${a + (b - a) * 0.3}, ${x + side} ${a + (b - a) * 0.7}, ${x} ${b}`;
  }

  const gold = [...document.querySelectorAll(".spotlight, .chapter")].map((el) => ({ top: pageTop(el), height: el.offsetHeight }));

  return {
    x,
    small,
    start,
    nodes,
    path,
    gold,
    width: Math.ceil(edge),
    height: nodes[nodes.length - 1] + 40, // ends just below the last module, so the page never grows
  };
}

// Distance from the top of the page, ignoring animations that move things temporarily.
function pageTop(element) {
  let top = 0;
  for (let el = element; el; el = el.offsetParent) top += el.offsetTop;
  return top;
}

// true when the visitor has not asked for reduced motion.
function useCalm() {
  const query = calmMotionOk;
  const [ok, setOk] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const list = matchMedia(query);
    const update = () => setOk(list.matches);
    list.addEventListener("change", update);
    return () => list.removeEventListener("change", update);
  }, [query]);
  return ok;
}

// The dot follows the scroll with a little delay (slow in, slow out),
// stretches with speed, squashes when it stops, and wakes each module it reaches.
function useDot(svgRef, shape, calm) {
  const state = useRef({ y: null, lit: [] });

  const run = useCallback(() => {
    const svg = svgRef.current;
    if (!svg || !shape || !calm) return undefined;

    // Measure points along the line once, so the dot's x for any y is a quick lookup.
    const line = svg.querySelector(".spine-line");
    const length = line.getTotalLength();
    const table = Array.from({ length: SAMPLES + 1 }, (_, i) => line.getPointAtLength((length * i) / SAMPLES));
    const at = (y) => {
      let lo = 0;
      let hi = SAMPLES;
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (table[mid].y < y) lo = mid;
        else hi = mid;
      }
      const a = table[lo];
      const b = table[hi];
      const t = b.y === a.y ? 0 : (y - a.y) / (b.y - a.y);
      return { x: a.x + (b.x - a.x) * t, angle: (Math.atan2(b.x - a.x, b.y - a.y) * 180) / Math.PI };
    };

    const dots = svg.querySelectorAll(".spine-dot");
    const done = svg.querySelectorAll(".spine-done");
    const nodes = (index) => svg.querySelectorAll(`.spine-node[data-index="${index}"]`);
    const end = shape.nodes[shape.nodes.length - 1];
    const s = state.current;
    if (s.y === null || s.y > end) s.y = shape.start;
    s.lit = shape.nodes.map((y) => s.y >= y - 1);
    let squash = { x: 1, y: 1 };
    let moving = false;

    // The dot sits a little below the middle of the screen; at the very bottom of the page
    // it goes all the way to the last module, even if that module is higher up.
    const target = () => {
      const atBottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
      if (atBottom) return end;
      return Math.min(end, Math.max(shape.start, scrollY + innerHeight * 0.55));
    };

    const draw = (speed) => {
      const { x, angle } = at(s.y);
      const stretch = 1 + Math.min(Math.abs(speed) / 40, 0.6); // longer when fast
      const sy = stretch * squash.y;
      const sx = (1 / stretch) * squash.x;
      dots.forEach((dot) =>
        dot.setAttribute("transform", `translate(${x} ${s.y}) rotate(${-angle}) scale(${sx} ${sy})`),
      );
      done.forEach((rect) => rect.setAttribute("height", Math.max(0, s.y)));
      shape.nodes.forEach((y, index) => {
        const reached = s.y >= y - 1;
        if (reached === s.lit[index]) return;
        s.lit[index] = reached;
        nodes(index).forEach((node) => node.classList.toggle("lit", reached));
        if (reached) wake(nodes(index), shape.x, y);
      });
    };

    const tick = () => {
      const before = s.y;
      s.y += (target() - s.y) * 0.12;
      const speed = s.y - before;
      if (Math.abs(target() - s.y) < 0.3 && Math.abs(speed) < 0.3) {
        s.y = target();
        gsap.ticker.remove(tick);
        moving = false;
        // Settle: a quick squash, then back to round (follow-through).
        squash = { x: 1.35, y: 0.7 };
        gsap.to(squash, { x: 1, y: 1, duration: 0.5, ease: "elastic.out(1, 0.4)", onUpdate: () => draw(0) });
      }
      draw(speed);
    };

    const onScroll = () => {
      if (moving) return;
      moving = true;
      gsap.ticker.add(tick);
    };

    shape.nodes.forEach((y, index) => nodes(index).forEach((node) => node.classList.toggle("lit", s.lit[index])));
    draw(0);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      removeEventListener("scroll", onScroll);
      gsap.ticker.remove(tick);
      gsap.killTweensOf(squash);
    };
  }, [svgRef, shape, calm]);

  useEffect(run, [run]);
}

// A module the dot has just reached: squashed flat, then springs back round.
function wake(copies, x, y) {
  const size = { x: 1.45, y: 0.55 };
  gsap.to(size, {
    x: 1,
    y: 1,
    duration: 0.8,
    ease: "elastic.out(1, 0.35)",
    onUpdate: () =>
      copies.forEach((node) => node.setAttribute("transform", `translate(${x} ${y}) scale(${size.x} ${size.y})`)),
  });
}
