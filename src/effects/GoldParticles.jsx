import { useEffect, useRef } from "react";

// Things you can play with.
const COUNT_DESKTOP = 450; // specks on computers
const COUNT_PHONE = 350; // specks on touch screens
const MOUSE_REACH = 180; // pixels around the mouse where specks gather
const GOLD = [255, 197, 61]; // #ffc53d
const LEVELS = 32; // how many brightnesses the twinkle steps through
const FOV = Math.tan((50 * Math.PI) / 360); // the "lens": near specks look bigger, far ones smaller

// Screens store colour on a curve. Dimming is done on real light amounts, then put back on the curve.
const toLight = (v) =>
  v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
const toScreen = (v) =>
  v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055;

// Soft round dots, drawn once: one picture for each brightness.
function makeDots() {
  return Array.from({ length: LEVELS }, (_, level) => {
    const bright = 0.35 + (0.65 * level) / (LEVELS - 1);
    const rgb = GOLD.map((c) =>
      Math.round(toScreen(toLight(c / 255) * bright) * 255),
    ).join(",");
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const pen = canvas.getContext("2d");
    const glow = pen.createRadialGradient(32, 32, 0, 32, 32, 32);
    glow.addColorStop(0, `rgba(${rgb},1)`);
    glow.addColorStop(0.35, `rgba(${rgb},0.8)`);
    glow.addColorStop(1, `rgba(${rgb},0)`);
    pen.fillStyle = glow;
    pen.fillRect(0, 0, 64, 64);
    return canvas;
  });
}

// One fixed canvas behind the whole page. The sections scroll over it.
// Drawn with the browser's own 2D canvas: no 3D library to download.
export default function GoldParticles() {
  const holder = useRef(null);

  useEffect(() => {
    const box = holder.current;
    const touch = window.matchMedia("(pointer: coarse)").matches;
    const count = touch ? COUNT_PHONE : COUNT_DESKTOP;

    const canvas = document.createElement("canvas");
    const pen = canvas.getContext("2d");
    if (!pen) return; // no canvas support: the page works without the field
    box.appendChild(canvas);
    let pixelRatio = Math.min(window.devicePixelRatio, touch ? 1.75 : 2);
    let shown = count;

    // Each speck: a place (0 to 1 across and down), a depth, a speed and a twinkle.
    const specks = Array.from({ length: count }, () => {
      const near = Math.random(); // 0 = far, 1 = near
      return {
        x: Math.random(),
        y: Math.random(),
        z: (near - 0.5) * 600,
        parallax: 0.15 + near * 0.6, // near specks move more when you scroll
        rise: 0.00015 + Math.random() * 0.0005,
        twinkle: Math.random() * Math.PI * 2,
        pushX: 0,
        pushY: 0,
      };
    });

    const dots = makeDots();
    const size = touch ? 9 : 11;

    let width = 0;
    let height = 0;
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * pixelRatio);
      canvas.height = Math.floor(height * pixelRatio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    const mouse = { x: -9999, y: -9999 };
    const onMove = (event) => {
      mouse.x = event.clientX;
      mouse.y = event.clientY;
    };
    const onLeave = () => {
      mouse.x = mouse.y = -9999;
    };

    // Adaptive quality: if the first 2 seconds run under 40 frames per second, go lighter.
    let frames = 0;
    let started = 0;
    let checked = false;
    const checkSpeed = (now) => {
      frames += 1;
      if (checked || now - started < 2000) return;
      checked = true;
      if ((frames * 1000) / (now - started) < 40) {
        pixelRatio = 1;
        resize();
        shown = Math.floor(count / 2); // draw only half the specks
      }
    };

    // Runs about 60 times a second: move every speck, then draw.
    let next = 0;
    const draw = (now) => {
      next = requestAnimationFrame(draw); // the browser pauses this when the tab is hidden
      // Resting (effects/Chapters.jsx hides the field): skip the work, and measure speed afresh later.
      if (box.classList.contains("resting")) {
        if (!checked) {
          frames = 0;
          started = now;
        }
        return;
      }
      checkSpeed(now);
      const scroll = window.scrollY;
      const time = now / 1000;

      pen.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      pen.clearRect(0, 0, width, height);
      pen.globalCompositeOperation = "lighter"; // light adds to light, so specks glint
      const distanceToScreen = height / 2 / FOV;

      specks.forEach((speck, i) => {
        speck.y -= speck.rise;
        if (speck.y < 0) speck.y += 1;

        let x = speck.x * width;
        // Scrolling slides each speck up by its own amount, wrapping round the screen.
        let y =
          (((speck.y * height - scroll * speck.parallax) % height) + height) %
          height;

        // Gather and swirl around the mouse.
        const dx = mouse.x - x;
        const dy = mouse.y - y;
        const distance = Math.hypot(dx, dy);
        let targetX = 0;
        let targetY = 0;
        if (distance < MOUSE_REACH && distance > 0) {
          const pull = (1 - distance / MOUSE_REACH) * 0.55;
          targetX = (dx - dy * 0.6) * pull; // towards the mouse, plus a sideways swirl
          targetY = (dy + dx * 0.6) * pull;
        }
        // Ease towards the target, so it glides instead of jumping.
        speck.pushX += (targetX - speck.pushX) * 0.06;
        speck.pushY += (targetY - speck.pushY) * 0.06;
        x += speck.pushX;
        y += speck.pushY;

        // Twinkle: brightness rises and falls on its own rhythm.
        if (i >= shown) return;
        const bright = 0.5 + 0.5 * Math.sin(time * 1.6 + speck.twinkle);
        const across = (size * height) / 2 / (distanceToScreen - speck.z);
        pen.drawImage(
          dots[Math.round(bright * (LEVELS - 1))],
          x - across / 2,
          y - across / 2,
          across,
          across,
        );
      });
    };

    resize();
    started = performance.now();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove);
    document.addEventListener("pointerleave", onLeave);
    next = requestAnimationFrame(draw);

    // Cleanup: stop everything and give the memory back.
    return () => {
      cancelAnimationFrame(next);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      canvas.remove();
    };
  }, []);

  return <div className="gold-field" ref={holder} aria-hidden="true" />;
}
