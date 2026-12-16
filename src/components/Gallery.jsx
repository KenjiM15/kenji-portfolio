import { useEffect, useRef, useState } from "react";

const FLING = 90; // how far (px) a drag must go to send the card away; less springs it back
const BEHIND = 2; // how many cards peek out from behind the top one

// The screenshots as a deck of cards. Click the top card, drag or swipe it away, or use the
// buttons or arrow keys: it flies off and goes to the back of the deck.
export default function Gallery({ images, title }) {
  const [top, setTop] = useState(0); // which screenshot is on top
  const [leaving, setLeaving] = useState(null); // the direction (-1 or 1) the top card is flying off in
  const [drag, setDrag] = useState(null); // { x, y } while the top card is being dragged
  const [full, setFull] = useState(false); // the full-size view is open
  const start = useRef(null);
  const closeRef = useRef(null);
  const fullRef = useRef(null);
  const openRef = useRef(null);
  const count = images.length;

  // The full-size view: focus its Close button when it opens, and the button that opened it
  // when it closes, so keyboard users land back where they were.
  // It is its own <dialog>, opened with showModal(): that puts it in the browser's top layer,
  // over everything, where the project panel's blur can't box it in.
  useEffect(() => {
    const box = fullRef.current;
    if (!box) return;
    if (full && !box.open) box.showModal();
    if (!full && box.open) box.close();
    if (full) closeRef.current?.focus();
  }, [full]);

  const closeFull = () => {
    setFull(false);
    openRef.current?.focus();
  };

  const fullKeys = (event) => {
    if (event.key === "ArrowRight") setTop((top + 1) % count);
    if (event.key === "ArrowLeft") previous();
  };

  const calm = () => !matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Send the top card off in a direction, then bring the next one forward.
  const next = (direction = 1) => {
    if (leaving) return;
    if (!calm()) return setTop((top + 1) % count);
    setLeaving(direction);
    setTimeout(() => {
      setTop((value) => (value + 1) % count);
      setLeaving(null);
    }, 280);
  };

  const previous = () => setTop((top - 1 + count) % count);

  const down = (event) => {
    if (event.button !== 0) return;
    start.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
  };

  const move = (event) => {
    if (!start.current) return;
    const x = event.clientX - start.current.x;
    const y = event.clientY - start.current.y;
    if (!drag && Math.abs(x) < 6) return; // a shaky click is not a drag
    if (!drag) event.currentTarget.setPointerCapture(start.current.id);
    setDrag({ x, y: y * 0.3 });
  };

  const up = () => {
    if (!start.current) return;
    start.current = null;
    if (!drag) return next(); // a click: next screenshot
    setDrag(null);
    if (Math.abs(drag.x) > FLING) next(Math.sign(drag.x));
  };

  const keys = (event) => {
    if (event.key === "ArrowRight") next();
    if (event.key === "ArrowLeft") previous();
  };

  return (
    <div className="deck" role="group" aria-roledescription="carousel" aria-label={`${title} screenshots`}>
      <div className="deck-stage" tabIndex={0} onKeyDown={keys}>
        {images.map((src, index) => {
          const place = (index - top + count) % count; // 0 = on top
          const shown = Math.min(place, BEHIND); // cards further back wait, hidden, behind the last one
          let transform = `translate(${shown * 14}px, ${shown * 12}px) rotate(${shown ? shown * 2.5 - 4 : 0}deg)`;
          let style = { zIndex: count - place, opacity: place > BEHIND ? 0 : 1 };
          if (place === 0 && drag) {
            transform = `translate(${drag.x}px, ${drag.y}px) rotate(${drag.x / 20}deg)`;
            style.transition = "none";
          }
          if (place === 0 && leaving) {
            transform = `translate(${leaving * 120}%, -2rem) rotate(${leaving * 16}deg)`;
            style.opacity = 0;
          }
          return (
            <div
              key={src}
              className={place === 0 ? "deck-card top" : "deck-card"}
              style={{ ...style, transform }}
              aria-hidden={place !== 0}
              {...(place === 0 && {
                onPointerDown: down,
                onPointerMove: move,
                onPointerUp: up,
                onPointerCancel: () => {
                  start.current = null;
                  setDrag(null);
                },
              })}
            >
              <img src={src} alt={`${title}, screenshot ${index + 1} of ${count}`} draggable="false" />
            </div>
          );
        })}
      </div>

      <div className="deck-controls">
        <button type="button" className="button" onClick={previous} aria-label="Previous screenshot">
          Back
        </button>
        <button type="button" className="button" onClick={() => next()} aria-label="Next screenshot">
          Next
        </button>
        <p aria-live="polite">
          {top + 1} of {count}
        </p>
        <button type="button" className="deck-open" ref={openRef} onClick={() => setFull(true)}>
          Open full size
        </button>
      </div>

      {/* Full size, over the project panel. Close (or Esc, or a click outside the picture) goes back to the deck. */}
      <dialog
        className="deck-full"
        ref={fullRef}
        data-lenis-prevent
        aria-label={`${title}, screenshot ${top + 1} of ${count}, full size`}
        onKeyDown={fullKeys}
        onCancel={(event) => {
          event.preventDefault(); // Esc: close only this view, not the whole project panel
          event.stopPropagation();
          closeFull();
        }}
        onClose={(event) => event.stopPropagation()} // its closing must not close the project panel too
        onClick={(event) => event.target === event.currentTarget && closeFull()}
      >
        {full && (
          <>
            <div className="deck-full-bar">
              <button type="button" className="button" onClick={previous} aria-label="Previous screenshot">
                Back
              </button>
              <button type="button" className="button" onClick={() => setTop((top + 1) % count)} aria-label="Next screenshot">
                Next
              </button>
              <p>
                {top + 1} of {count}
              </p>
              <button type="button" className="button deck-full-close" ref={closeRef} onClick={closeFull}>
                Back to screenshots
              </button>
            </div>
            <img src={images[top]} alt={`${title}, screenshot ${top + 1} of ${count}`} />
          </>
        )}
      </dialog>
    </div>
  );
}
