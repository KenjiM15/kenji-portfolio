import { calmMotionOk, gsap } from "./gsapSetup";

// After a message is sent: the Send button winds up, then a gold dot leaves it,
// flies in an arc and drops into the envelope, which squashes as it catches it.
// Called by components/ContactForm.jsx. Does nothing under reduced motion.
export function flyToInbox(from, to) {
  if (!from || !to || !matchMedia(calmMotionOk).matches) return;

  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  const start = { x: a.left + a.width / 2, y: a.top + a.height / 2 };
  const end = { x: b.left + b.width / 2, y: b.top + b.height / 2 };
  const peak = { x: (start.x + end.x) / 2, y: Math.min(start.y, end.y) - 140 }; // the top of the arc

  const dot = document.createElement("div");
  dot.className = "send-dot";
  document.body.append(dot);

  // A point on the arc, t from 0 (button) to 1 (envelope).
  const at = (t) => ({
    x: (1 - t) ** 2 * start.x + 2 * (1 - t) * t * peak.x + t ** 2 * end.x,
    y: (1 - t) ** 2 * start.y + 2 * (1 - t) * t * peak.y + t ** 2 * end.y,
  });

  const flight = { t: 0 };
  const place = () => {
    const here = at(flight.t);
    const ahead = at(Math.min(1, flight.t + 0.03));
    const speed = Math.hypot(ahead.x - here.x, ahead.y - here.y);
    const stretch = 1 + Math.min(speed / 25, 0.8); // longer when it moves fast
    const angle = (Math.atan2(ahead.y - here.y, ahead.x - here.x) * 180) / Math.PI;
    gsap.set(dot, { x: here.x, y: here.y, rotation: angle, scaleX: stretch, scaleY: 1 / stretch });
  };

  gsap.set(dot, { x: start.x, y: start.y, xPercent: -50, yPercent: -50, scale: 0 });
  gsap
    .timeline({ onComplete: () => dot.remove() })
    .to(from, { scale: 0.9, duration: 0.12, ease: "power2.out" }) // wind-up
    .to(from, { scale: 1, duration: 0.5, ease: "elastic.out(1, 0.4)" })
    .to(dot, { scale: 1, duration: 0.12 }, "<")
    .to(flight, { t: 1, duration: 0.75, ease: "power2.inOut", onUpdate: place }, "<")
    .to(dot, { scale: 0, duration: 0.12 })
    .fromTo(
      to,
      { scaleX: 1.4, scaleY: 0.65 },
      { scaleX: 1, scaleY: 1, duration: 0.7, ease: "elastic.out(1, 0.35)" },
      "<",
    );
}
