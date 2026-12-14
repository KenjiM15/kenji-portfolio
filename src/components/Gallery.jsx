import { useRef } from "react";

const RUBBER = 0.3; // how far the strip stretches past its end (0 = not at all, 1 = freely)

// A sideways strip of screenshots. Fingers and trackpads scroll it as usual;
// with a mouse you can drag it, and it springs back if you pull past either end.
export default function Gallery({ images, title }) {
  const strip = useRef(null); // the box that scrolls
  const track = useRef(null); // the row of pictures inside it
  const drag = useRef(null); // details of the drag in progress, or null
  const dragged = useRef(false);

  const down = (event) => {
    dragged.current = false;
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const box = strip.current;
    drag.current = { x: event.clientX, from: box.scrollLeft, max: box.scrollWidth - box.clientWidth };
  };

  const move = (event) => {
    if (!drag.current) return;
    const { x, from, max } = drag.current;
    const distance = event.clientX - x;
    if (!dragged.current && Math.abs(distance) < 5) return; // a shaky click is not a drag
    dragged.current = true;
    strip.current.setPointerCapture(event.pointerId);

    const wanted = from - distance;
    const allowed = Math.min(max, Math.max(0, wanted));
    strip.current.scrollLeft = allowed;
    track.current.style.transition = "none";
    track.current.style.translate = `${(allowed - wanted) * RUBBER}px`; // the stretch
  };

  const up = () => {
    if (!drag.current) return;
    drag.current = null;
    // Spring back, overshooting very slightly.
    track.current.style.transition = "translate 0.5s cubic-bezier(0.2, 1.4, 0.4, 1)";
    track.current.style.translate = "0px";
  };

  return (
    <div
      className="gallery"
      ref={strip}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onClickCapture={(event) => {
        if (dragged.current) event.preventDefault(); // a drag must not open the picture
      }}
    >
      <div className="gallery-track" ref={track}>
        {images.map((src, index) => (
          <a key={src} href={src} target="_blank" rel="noreferrer" draggable="false">
            <img src={src} alt={`${title}, screenshot ${index + 1}`} draggable="false" />
          </a>
        ))}
      </div>
    </div>
  );
}
