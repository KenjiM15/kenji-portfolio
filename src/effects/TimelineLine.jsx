import { useEffect } from "react";
import { calmMotionOk, gsap, ScrollTrigger } from "./gsapSetup";

// The run history "logs" each timeline row as it scrolls into view:
// its status pill waits, then pops to done (squash, then settle).
export default function TimelineLine() {
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(calmMotionOk, () => {
      const rows = gsap.utils.toArray(".timeline li");
      rows.forEach((row) => row.classList.add("waiting"));

      const log = (row, delay = 0) => {
        const pill = row.querySelector(".run-pill");
        gsap.delayedCall(delay, () => {
          row.classList.remove("waiting");
          gsap.fromTo(
            pill,
            { scaleX: 1.25, scaleY: 0.75 },
            { scaleX: 1, scaleY: 1, duration: 0.7, ease: "elastic.out(1, 0.4)" },
          );
        });
      };

      // Rows that arrive together log one after another, a fifth of a second apart.
      ScrollTrigger.batch(rows, {
        start: "top 80%",
        once: true,
        onEnter: (batch) => batch.forEach((row, index) => log(row, 0.35 + index * 0.2)),
      });

      return () => rows.forEach((row) => row.classList.remove("waiting"));
    });

    return () => mm.revert();
  }, []);

  return null;
}
