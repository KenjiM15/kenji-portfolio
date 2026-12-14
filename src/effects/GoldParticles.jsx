import { useEffect, useRef } from "react";
import * as THREE from "three";

// Things you can play with.
const COUNT_DESKTOP = 900; // specks on computers
const COUNT_PHONE = 350; // specks on touch screens
const MOUSE_REACH = 180; // pixels around the mouse where specks gather
// Where the face sits in the title photo, in the photo's own pixels (1600 x 1000).
// Kept clear of specks. Adjust these once your real photo is in.
const PHOTO = { width: 1600, height: 1000 };
const FACE = { x: 800, y: 370, rx: 190, ry: 240 };
const GOLD = new THREE.Color("#ffc53d");

// A soft round dot, drawn once and used for every speck.
function makeDot() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const pen = canvas.getContext("2d");
  const glow = pen.createRadialGradient(32, 32, 0, 32, 32, 32);
  glow.addColorStop(0, "rgba(255,255,255,1)");
  glow.addColorStop(0.35, "rgba(255,255,255,0.8)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  pen.fillStyle = glow;
  pen.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

// One fixed canvas behind the whole page. The sections scroll over it.
export default function GoldParticles() {
  const holder = useRef(null);

  useEffect(() => {
    const box = holder.current;
    const touch = window.matchMedia("(pointer: coarse)").matches;
    const count = touch ? COUNT_PHONE : COUNT_DESKTOP;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true }); // alpha: see-through background
    } catch {
      return; // no 3D support: the page works without the field
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, touch ? 1.75 : 2));
    box.appendChild(renderer.domElement);

    // The three things every three.js picture needs: a scene, a camera, a renderer.
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 1, 5000);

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

    const positions = new Float32Array(count * 3); // x, y, z for every speck
    const colors = new Float32Array(count * 3); // r, g, b: dimmer gold = fainter speck
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const dot = makeDot();
    const material = new THREE.PointsMaterial({
      size: touch ? 9 : 11,
      map: dot,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending, // light adds to light, so specks glint
    });
    scene.add(new THREE.Points(geometry, material));

    let width = 0;
    let height = 0;
    const face = { x: 0, y: 0, rx: 0, ry: 0 }; // the face, in screen pixels
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      // The photo is scaled to cover the screen (CSS object-fit: cover), centred
      // across and pinned to the top, so the face moves and grows with it.
      const scale = Math.max(width / PHOTO.width, height / PHOTO.height);
      face.x = (width - PHOTO.width * scale) / 2 + FACE.x * scale;
      face.y = FACE.y * scale;
      face.rx = FACE.rx * scale;
      face.ry = FACE.ry * scale;
      renderer.setSize(width, height);
      camera.aspect = width / height;
      // At this distance, 1 unit in the scene equals 1 pixel on screen.
      camera.position.z = height / 2 / Math.tan((camera.fov * Math.PI) / 360);
      camera.updateProjectionMatrix();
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
        renderer.setPixelRatio(1);
        resize();
        geometry.setDrawRange(0, Math.floor(count / 2)); // draw only half the specks
      }
    };

    // Runs about 60 times a second: move every speck, then draw.
    const draw = (now) => {
      checkSpeed(now);
      const scroll = window.scrollY;
      const time = now / 1000;

      specks.forEach((speck, i) => {
        speck.y -= speck.rise;
        if (speck.y < 0) speck.y += 1;

        let x = speck.x * width;
        // Scrolling slides each speck up by its own amount, wrapping round the screen.
        let y = (((speck.y * height - scroll * speck.parallax) % height) + height) % height;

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

        // Keep your face clear while the title screen is in view.
        const faceX = face.x;
        const faceY = face.y - scroll;
        const fx = (x - faceX) / face.rx;
        const fy = (y - faceY) / face.ry;
        const inside = Math.hypot(fx, fy);
        if (inside < 1 && inside > 0) {
          x = faceX + (fx / inside) * face.rx;
          y = faceY + (fy / inside) * face.ry;
        }

        // three.js counts from the centre, with y pointing up. Correct for depth so each
        // speck lands exactly where we placed it.
        const depth = (camera.position.z - speck.z) / camera.position.z;
        positions[i * 3] = (x - width / 2) * depth;
        positions[i * 3 + 1] = (height / 2 - y) * depth;
        positions[i * 3 + 2] = speck.z;

        // Twinkle: brightness rises and falls on its own rhythm.
        const glow = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 1.6 + speck.twinkle));
        colors[i * 3] = GOLD.r * glow;
        colors[i * 3 + 1] = GOLD.g * glow;
        colors[i * 3 + 2] = GOLD.b * glow;
      });

      geometry.attributes.position.needsUpdate = true;
      geometry.attributes.color.needsUpdate = true;
      renderer.render(scene, camera);
    };

    resize();
    started = performance.now();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove);
    document.addEventListener("pointerleave", onLeave);
    renderer.setAnimationLoop(draw); // pauses on its own when the tab is hidden

    // Cleanup: stop everything and give the memory back.
    return () => {
      renderer.setAnimationLoop(null);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      geometry.dispose();
      material.dispose();
      dot.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div className="gold-field" ref={holder} aria-hidden="true" />;
}
