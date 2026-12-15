import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { calmMotionOk, gsap } from "../effects/gsapSetup";

// How the dot moves between two modules: it pulls back a little first (anticipation),
// speeds up and slows down (slow in, slow out), and overshoots into the module (follow-through).
const hop = gsap.parseEase("back.inOut(1.3)");

// Your flow drawn like a Make.com scenario: round modules joined by dotted links.
// lit = how many modules are done; wire = how far (0 to 1) the dot is towards the next one.
// branch (optional) = a second route out of one module, like a Make router.
export default function ScenarioCanvas({ steps, branch, lit, wire }) {
  const boxRef = useRef(null);
  const nodes = useRef([]); // the round module of each step
  const branchNode = useRef(null);
  const paths = useRef([]); // the dotted links, used to find where the dot is
  const dotRef = useRef(null);
  const [links, setLinks] = useState(null);
  const at = branch ? steps.indexOf(branch.from) : -1; // which step the router is

  // Measure where each module is and draw the links between them. Again on resize.
  useLayoutEffect(() => {
    const box = boxRef.current;
    const measure = () => setLinks(drawLinks(box, nodes.current, branchNode.current));
    measure();
    const watcher = new ResizeObserver(measure);
    watcher.observe(box);
    return () => watcher.disconnect();
  }, [steps.length]);

  // Place the dot on the link it is travelling along.
  useLayoutEffect(() => {
    const dot = dotRef.current;
    if (!dot) return;
    const path = paths.current[Math.min(lit - 1, paths.current.length - 1)];
    if (lit === 0 || !path) {
      dot.style.display = "none";
      return;
    }
    dot.style.display = "";
    const t = lit - 1 < paths.current.length ? wire : 1; // finished: rest on the last module
    const length = path.getTotalLength();
    const here = pointAt(path, length, hop(t) * length);
    const ahead = pointAt(path, length, hop(Math.min(1, t + 0.02)) * length);
    const speed = Math.hypot(ahead.x - here.x, ahead.y - here.y);
    const stretch = 1 + Math.min(speed / 8, 0.7); // longer when it moves fast
    const angle = (Math.atan2(ahead.y - here.y, ahead.x - here.x) * 180) / Math.PI;
    dot.setAttribute(
      "transform",
      `translate(${here.x} ${here.y}) rotate(${speed ? angle : 0}) scale(${stretch} ${1 / stretch})`,
    );
  }, [lit, wire, links]);

  // A module the dot has just reached squashes flat, then springs back round.
  const before = useRef(lit);
  useEffect(() => {
    const was = before.current;
    before.current = lit;
    const node = nodes.current[lit - 1];
    if (lit <= was || !node || !matchMedia(calmMotionOk).matches) return;
    gsap.fromTo(
      node,
      { scaleX: 1.35, scaleY: 0.7 },
      { scaleX: 1, scaleY: 1, duration: 0.7, ease: "elastic.out(1, 0.35)", overwrite: true },
    );
  }, [lit]);

  // How much of each link is drawn solid: done links fully, the current one up to the dot.
  const drawn = (index) => {
    if (index < lit - 1) return 1;
    if (index === lit - 1) return Math.min(1, Math.max(0, hop(wire)));
    return 0;
  };

  return (
    <div className="scenario" ref={boxRef} style={{ "--n": steps.length }}>
      {links && (
        <svg className="links" width={links.width} height={links.height} aria-hidden="true" focusable="false">
          {links.main.map((d, index) => (
            <g key={index}>
              <path className="link" d={d} ref={(el) => (paths.current[index] = el)} />
              <path className="link drawn" d={d} pathLength="1" style={{ strokeDashoffset: 1 - drawn(index) }} />
            </g>
          ))}
          {links.branch && (
            // When the dot reaches the router, the second route flickers: the router checking it.
            <path key={lit === at + 1 ? "check" : "rest"} className={lit === at + 1 ? "link route peek" : "link route"} d={links.branch} />
          )}
          <g ref={dotRef} className="scenario-dot">
            <circle r="7" />
          </g>
        </svg>
      )}

      <ol aria-label="How it works">
        {steps.map((step, index) => (
          <li key={step} className={kind(index, at, lit)}>
            <span className="node" ref={(el) => (nodes.current[index] = el)} aria-hidden="true">
              <Icon name={index === 0 ? "trigger" : index === at ? "router" : "done"} />
            </span>
            <span className="label">{step}</span>
            {index === at && (
              <div className="branch">
                <span className="node" ref={branchNode} aria-hidden="true">
                  <Icon name="mail" />
                </span>
                <span className="label">
                  <span className="when">{branch.when}:</span> {branch.step}
                </span>
              </div>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

// Class names for one module: its role, and whether the dot has reached it.
function kind(index, at, lit) {
  const names = [];
  if (index === 0) names.push("trigger");
  if (index === at) names.push("router");
  if (index < lit) names.push("lit");
  return names.join(" ") || undefined;
}

// Small line icons drawn on a 24 by 24 grid.
function Icon({ name }) {
  const shapes = {
    trigger: <path className="solid" d="M13.5 2 4.5 13.5H11l-1 8.5 9.5-12.5H13z" />, // lightning: starts the scenario
    router: <path d="M4 12h6c3 0 3-6 6.5-6H20M10 12c3 0 3 6 6.5 6H20" />, // one line splitting in two
    done: <path d="m5 12.5 4.5 4.5L19 7" />, // tick, shown once the module has run
    mail: (
      <>
        <rect x="3" y="6" width="18" height="12" rx="2" />
        <path d="m3.5 7 8.5 6 8.5-6" />
      </>
    ),
  };
  return <svg viewBox="0 0 24 24">{shapes[name]}</svg>;
}

// The centre of an element, measured from the top left of the canvas.
function centre(element, box) {
  const r = element.getBoundingClientRect();
  return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top };
}

// Builds the link shapes. On a wide screen the modules sit in a row and the links arch over;
// on a phone they sit in a column and the links bow sideways.
function drawLinks(box, nodeElements, branchElement) {
  const frame = box.getBoundingClientRect();
  const points = nodeElements.filter(Boolean).map((el) => centre(el, frame));
  const column = matchMedia("(max-width: 760px)").matches;

  const main = points.slice(1).map((b, i) => {
    const a = points[i];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    if (column) return `M ${a.x} ${a.y} C ${a.x + 12} ${a.y + dy * 0.35}, ${b.x + 12} ${b.y - dy * 0.35}, ${b.x} ${b.y}`;
    return `M ${a.x} ${a.y} C ${a.x + dx * 0.35} ${a.y - 22}, ${b.x - dx * 0.35} ${b.y - 22}, ${b.x} ${b.y}`;
  });

  let branch = null;
  const router = branchElement && nodeElements[nodeElements.findIndex((el) => el?.parentElement.contains(branchElement))];
  if (router) {
    const a = centre(router, frame);
    const b = centre(branchElement, frame);
    branch = column
      ? `M ${a.x} ${a.y} C ${a.x} ${a.y + (b.y - a.y) * 0.9}, ${a.x + (b.x - a.x) * 0.3} ${b.y}, ${b.x} ${b.y}`
      : `M ${a.x} ${a.y} Q ${b.x} ${a.y} ${b.x} ${a.y + Math.min(40, (b.y - a.y) / 2)} L ${b.x} ${b.y}`;
  }

  return { main, branch, width: frame.width, height: frame.height };
}

// A point on a path. Before the start or past the end (when the dot pulls back or overshoots)
// it carries on in a straight line.
function pointAt(path, length, distance) {
  if (distance >= 0 && distance <= length) return path.getPointAtLength(distance);
  const edge = distance < 0 ? 0 : length;
  const inside = distance < 0 ? Math.min(1, length) : Math.max(0, length - 1);
  const p = path.getPointAtLength(edge);
  const q = path.getPointAtLength(inside);
  const beyond = distance < 0 ? -distance : distance - length;
  return { x: p.x + (p.x - q.x) * beyond, y: p.y + (p.y - q.y) * beyond };
}
