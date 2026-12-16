// The intro's picture, drawn on a <canvas> frame by frame (Intro.jsx runs the clock).
// A Make-style canvas in gold on black:
// 1. the dotted grid starts as a tilted floor and tilts up to face you, waking in a ripple,
// 2. three modules drop onto the grid, squash as they land and send a small ripple,
// 3. a "Run once" button is pressed and a dot with a "you" tag runs the scenario,
//    each module lights up and shows a "1" bubble (like Make's operation count),
// 4. the last module sends a shockwave through the grid and bursts until the screen is gold.
// The real name then rises on the title screen (ScrollReveal.jsx), so it isn't drawn here.

// The timing, in seconds.
const LAND = [1.05, 1.17, 1.29]; // when each module lands
const RUN = 1.6; // "Run once" is pressed
const LEG = 0.62; // time for the dot to travel one link
const RUN_END = RUN + 2 * LEG;
const BURST = [RUN_END + 0.15, RUN_END + 0.75]; // the gold burst grows over this span
export const COVERED = BURST[1]; // the screen is all gold: the intro can hand over

const GAP = 24; // space between grid dots
const clamp = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const backOut = (t) => 1 + 3.2 * Math.pow(t - 1, 3) + 2.2 * Math.pow(t - 1, 2);

export function createScene(canvas, { labels, gold, text }) {
  const x = canvas.getContext("2d");
  let W, H, ratio, cx, cy, mods, R, small;
  let mouseX = -999;
  let mouseY = -999;

  const resize = () => {
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * ratio;
    canvas.height = H * ratio;
    small = W < 600;
    R = small ? 21 : 26;
    cx = W / 2;
    cy = H * 0.46;
    mods = small ? [W * 0.2, W * 0.5, W * 0.8] : [W / 2 - Math.min(W * 0.26, 360), W / 2, W / 2 + Math.min(W * 0.26, 360)];
  };
  resize();

  // A point on the arched link between modules a and b (u from 0 to 1).
  const along = (a, b, u) => {
    const lift = (b - a) * 0.3;
    const v = 1 - u;
    return [v ** 3 * a + 3 * v * v * u * (a + lift) + 3 * v * u * u * (b - lift) + u ** 3 * b, cy - 3 * v * u * lift];
  };

  const pill = (X, Y, w, h) => {
    x.beginPath();
    x.roundRect(X - w / 2, Y - h / 2, w, h, h / 2);
  };

  // Small line icons: a clock (trigger), layers (load) and a check (done).
  const icon = (i, colour) => {
    x.strokeStyle = colour;
    x.lineWidth = 2.4;
    x.lineCap = "round";
    x.lineJoin = "round";
    x.beginPath();
    if (i === 0) {
      x.arc(0, 0, 9, 0, 7);
      x.moveTo(0, 0);
      x.lineTo(0, -6);
      x.moveTo(0, 0);
      x.lineTo(4.5, 2);
    } else if (i === 1) {
      [-6, 0, 6].forEach((o) => {
        x.moveTo(-9, o);
        x.lineTo(9, o);
      });
    } else {
      x.moveTo(-8, 0);
      x.lineTo(-2, 6);
      x.lineTo(9, -6);
    }
    x.stroke();
  };

  const draw = (t) => {
    x.setTransform(ratio, 0, 0, ratio, 0, 0);
    x.fillStyle = "#000";
    x.fillRect(0, 0, W, H);

    const tilt = 1.15 * (1 - easeInOut(clamp(t, 0, 1.1))); // the floor tilting up
    const zoom = 1 + 0.06 * easeInOut(clamp(t, 1.2, 3.1)); // the slow camera push
    const leg = clamp(t, RUN, RUN_END) * 2; // 0 to 2 across the two links
    const dot =
      t >= RUN && leg < 2
        ? leg < 1
          ? along(mods[0], mods[1], easeInOut(leg))
          : along(mods[1], mods[2], easeInOut(leg - 1))
        : null;
    const shock = clamp(t, RUN_END + 0.08, RUN_END + 0.75);
    const shockR = shock * Math.hypot(W, H) * 0.9;
    const front = 60 + t * Math.max(620, W * 0.6); // the edge of the waking ripple
    const lean = 120 * Math.sin(tilt);

    // 1. The grid. Each dot is placed on a tilted floor, then brightened by whatever is near it.
    const depth = 520;
    for (let gx = -W * 0.6; gx < W * 1.6; gx += GAP) {
      for (let gy = -H; gy < H * 2; gy += GAP) {
        const dc = Math.hypot(gx - cx, gy - cy);
        if (dc > front) continue;
        const dy = (gy - cy) * zoom;
        const z = dy * Math.sin(tilt);
        const s = depth / (depth + z);
        if (s <= 0 || s > 3) continue;
        let X = cx + (gx - cx) * zoom * s;
        let Y = cy + lean + dy * Math.cos(tilt) * s;
        if (X < -10 || X > W + 10 || Y < -10 || Y > H + 10) continue;

        let alpha = 0.22;
        let r = 1.1 * s;
        const ripple = Math.max(0, 1 - Math.abs(dc - front) / 50);
        alpha += ripple * 0.7;
        r += ripple * 1.6;

        const toMouse = Math.hypot(X - mouseX, Y - mouseY);
        if (toMouse < 90) {
          const k = 1 - toMouse / 90;
          r += k * 2.4;
          alpha += k * 0.6;
        }
        LAND.forEach((at, i) => {
          const p = clamp(t, at, at + 0.5);
          if (p > 0 && p < 1) {
            const w = Math.max(0, 1 - Math.abs(Math.hypot(gx - mods[i], gy - cy) - p * 110) / 18) * (1 - p);
            alpha += w * 0.8;
            r += w * 1.4;
          }
        });
        if (dot) {
          const toDot = Math.hypot(X - dot[0], Y - dot[1]);
          if (toDot < 70) {
            const k = 1 - toDot / 70;
            alpha += k * 0.6;
            r += k * 1.4;
          }
        }
        if (shock > 0 && shock < 1) {
          const ds = Math.hypot(X - mods[2], Y - cy);
          const w = Math.max(0, 1 - Math.abs(ds - shockR) / 60);
          if (w > 0) {
            const angle = Math.atan2(Y - cy, X - mods[2]);
            X += Math.cos(angle) * w * 18;
            Y += Math.sin(angle) * w * 18;
            alpha += w * 0.7;
            r += w * 1.5;
          }
        }
        x.globalAlpha = Math.min(1, alpha);
        x.fillStyle = gold;
        x.beginPath();
        x.arc(X, Y, r, 0, 7);
        x.fill();
      }
    }
    x.globalAlpha = 1;

    // Everything else is pushed in with the camera.
    x.translate(cx, cy);
    x.scale(zoom, zoom);
    x.translate(-cx, -cy);

    // 2. The dotted links, turning solid gold behind the running dot.
    for (let i = 0; i < 2; i++) {
      const a = mods[i];
      const b = mods[i + 1];
      const lift = (b - a) * 0.3;
      const shown = clamp(t, LAND[i + 1], LAND[i + 1] + 0.25);
      if (!shown) continue;
      x.setLineDash([0, 10]);
      x.lineCap = "round";
      x.lineWidth = 3.5;
      x.globalAlpha = 0.5 * shown;
      x.strokeStyle = gold;
      x.beginPath();
      x.moveTo(a, cy);
      x.bezierCurveTo(a + lift, cy - lift, b - lift, cy - lift, b, cy);
      x.stroke();
      x.setLineDash([]);
      x.globalAlpha = 1;
      const passed = Math.min(1, Math.max(0, leg - i));
      if (passed > 0) {
        x.beginPath();
        for (let k = 0; k <= 40; k++) {
          const p = along(a, b, (easeInOut(passed) * k) / 40);
          if (k) x.lineTo(p[0], p[1]);
          else x.moveTo(p[0], p[1]);
        }
        x.stroke();
      }
    }

    // 3. The modules: drop, squash, light up, "1" bubble.
    x.textAlign = "center";
    mods.forEach((m, i) => {
      const fall = clamp(t, LAND[i] - 0.32, LAND[i]);
      if (fall <= 0) return;
      const drop = -H * 0.7 * (1 - fall * fall);
      const since = t - LAND[i];
      const squash = since > 0 ? Math.exp(-since * 7) * Math.cos(since * 22) : 0;
      const litAt = RUN + i * LEG;
      const lit = t >= litAt;
      const pop = lit ? 1 + 0.22 * Math.exp(-(t - litAt) * 6) * Math.sin(Math.min(1, (t - litAt) / 0.3) * Math.PI) : 1;

      x.save();
      x.translate(m, cy + drop + R);
      x.scale((1 + squash * 0.25) * pop, (1 - squash * 0.3) * pop);
      x.translate(0, -R);
      x.beginPath();
      x.arc(0, 0, R, 0, 7);
      x.fillStyle = lit ? gold : "#000";
      x.fill();
      x.lineWidth = 3;
      x.strokeStyle = gold;
      x.stroke();
      icon(i, lit ? "#000" : gold);
      x.restore();

      x.globalAlpha = easeOut(clamp(t, LAND[i], LAND[i] + 0.3));
      x.font = `600 ${small ? 12 : 14}px "Instrument Sans", system-ui, sans-serif`;
      x.textBaseline = "alphabetic";
      x.fillStyle = text;
      x.fillText(labels[i], m, cy + R + 26);
      x.globalAlpha = 1;

      if (lit) {
        const grow = backOut(clamp(t, litAt + 0.05, litAt + 0.35));
        x.save();
        x.translate(m + R * 0.78, cy - R * 0.78);
        x.scale(grow, grow);
        x.beginPath();
        x.arc(0, 0, 10, 0, 7);
        x.fillStyle = text;
        x.fill();
        x.fillStyle = "#000";
        x.font = '600 12px "Instrument Sans", system-ui, sans-serif';
        x.textBaseline = "middle";
        x.fillText("1", 0, 1);
        x.restore();
      }
    });

    // 4. The running dot, carrying the visitor ("you").
    if (dot) {
      x.fillStyle = text;
      x.beginPath();
      x.arc(dot[0], dot[1], 6, 0, 7);
      x.fill();
      x.fillStyle = gold;
      pill(dot[0], dot[1] - 22, 40, 20);
      x.fill();
      x.fillStyle = "#000";
      x.font = '600 12px "Instrument Sans", system-ui, sans-serif';
      x.textBaseline = "middle";
      x.fillText("you", dot[0], dot[1] - 21);
    }

    x.setTransform(ratio, 0, 0, ratio, 0, 0);

    // 5. The "Run once" button: appears, gets pressed, fades when the run ends.
    const appear = backOut(clamp(t, 1.25, 1.5));
    const leave = 1 - clamp(t, RUN_END, RUN_END + 0.3);
    if (t > 1.25 && leave > 0) {
      const pressed = t > RUN - 0.12 && t < RUN + 0.08 ? 0.9 : 1;
      const on = t >= RUN - 0.05;
      x.save();
      x.globalAlpha = leave;
      x.translate(cx, Math.min(H - 56, cy + 150));
      x.scale(appear * pressed, appear * pressed);
      pill(0, 0, 124, 38);
      x.fillStyle = on ? gold : "#000";
      x.fill();
      x.lineWidth = 1.5;
      x.strokeStyle = gold;
      x.stroke();
      x.fillStyle = on ? "#000" : gold;
      x.beginPath();
      x.moveTo(-40, -7);
      x.lineTo(-40, 7);
      x.lineTo(-29, 0);
      x.fill();
      x.font = '600 14px "Instrument Sans", system-ui, sans-serif';
      x.textAlign = "left";
      x.textBaseline = "middle";
      x.fillText("Run once", -21, 1);
      x.restore();
    }

    // 6. The burst from the last module, until the screen is gold.
    const b = clamp(t, BURST[0], BURST[1]);
    if (b > 0) {
      const bx = cx + (mods[2] - cx) * zoom;
      const reach = Math.hypot(Math.max(bx, W - bx), Math.max(cy, H - cy));
      x.fillStyle = gold;
      x.beginPath();
      x.arc(bx, cy, (reach + 40) * Math.pow(b, 2.3) + R, 0, 7);
      x.fill();
    }
  };

  return {
    draw,
    resize,
    pointer: (px, py) => {
      mouseX = px;
      mouseY = py;
    },
  };
}
