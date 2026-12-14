import { useEffect, useRef } from "react";
import * as THREE from "three";

// Things you can play with.
const COUNT = 600; // how many specks
const MOUSE_REACH = 140; // pixels around the mouse that push specks away
const FACE = { x: 0.5, y: 0.38, rx: 0.13, ry: 0.24 }; // kept clear, as fractions of the screen

// A soft round dot, drawn once and used for every speck.
function makeDot() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const pen = canvas.getContext("2d");
  pen.fillStyle = "#fff";
  pen.beginPath();
  pen.arc(32, 32, 28, 0, Math.PI * 2);
  pen.fill();
  return new THREE.CanvasTexture(canvas);
}

export default function GoldParticles() {
  const holder = useRef(null);

  useEffect(() => {
    const box = holder.current;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true }); // alpha: see-through background
    } catch {
      return; // no 3D support: the photo alone is the fallback
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    box.appendChild(renderer.domElement);

    // The three things every three.js picture needs: a scene, a camera, a renderer.
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 1, 5000);

    // Each speck: a place (0 to 1 across and down), a depth, and a rising speed.
    const specks = Array.from({ length: COUNT }, () => ({
      x: Math.random(),
      y: Math.random(),
      z: (Math.random() - 0.5) * 400,
      speed: 0.0002 + Math.random() * 0.0006,
      pushX: 0,
      pushY: 0,
    }));

    const positions = new Float32Array(COUNT * 3); // x, y, z for every speck
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const dot = makeDot();
    const material = new THREE.PointsMaterial({
      color: "#ffe9a8",
      size: 8,
      map: dot,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending, // light adds to light, so specks glint
    });
    scene.add(new THREE.Points(geometry, material));

    let width = 0;
    let height = 0;
    const resize = () => {
      width = box.clientWidth;
      height = box.clientHeight;
      renderer.setSize(width, height);
      camera.aspect = width / height;
      // At this distance, 1 unit in the scene equals 1 pixel on screen.
      camera.position.z = height / 2 / Math.tan((camera.fov * Math.PI) / 360);
      camera.updateProjectionMatrix();
    };

    const mouse = { x: -9999, y: -9999 };
    const onMove = (event) => {
      const rect = box.getBoundingClientRect();
      mouse.x = event.clientX - rect.left;
      mouse.y = event.clientY - rect.top;
    };

    // Runs about 60 times a second: move every speck, then draw.
    const draw = () => {
      specks.forEach((speck, i) => {
        speck.y -= speck.speed;
        if (speck.y < 0) speck.y = 1; // left the top, start again at the bottom

        let x = speck.x * width;
        let y = speck.y * height;

        // Push away from the mouse.
        const dx = x - mouse.x;
        const dy = y - mouse.y;
        const distance = Math.hypot(dx, dy);
        let targetX = 0;
        let targetY = 0;
        if (distance < MOUSE_REACH && distance > 0) {
          const force = MOUSE_REACH - distance;
          targetX = (dx / distance) * force;
          targetY = (dy / distance) * force;
        }
        // Ease towards the pushed position, so it glides instead of jumping.
        speck.pushX += (targetX - speck.pushX) * 0.08;
        speck.pushY += (targetY - speck.pushY) * 0.08;
        x += speck.pushX;
        y += speck.pushY;

        // Keep the face area clear: anything inside the oval moves to its edge.
        const fx = (x / width - FACE.x) / FACE.rx;
        const fy = (y / height - FACE.y) / FACE.ry;
        const inside = Math.hypot(fx, fy);
        if (inside < 1 && inside > 0) {
          x = (FACE.x + (fx / inside) * FACE.rx) * width;
          y = (FACE.y + (fy / inside) * FACE.ry) * height;
        }

        // three.js counts from the centre, with y pointing up. A camera shifts near and
        // far things, so correct for depth to keep each speck exactly where we want it.
        const depth = (camera.position.z - speck.z) / camera.position.z;
        positions[i * 3] = (x - width / 2) * depth;
        positions[i * 3 + 1] = (height / 2 - y) * depth;
        positions[i * 3 + 2] = speck.z;
      });

      geometry.attributes.position.needsUpdate = true;
      renderer.render(scene, camera);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove);

    // Stop drawing when the title screen is scrolled out of view.
    const watcher = new IntersectionObserver(([entry]) => {
      renderer.setAnimationLoop(entry.isIntersecting ? draw : null);
    });
    watcher.observe(box);

    // Cleanup: stop everything and give the memory back.
    return () => {
      watcher.disconnect();
      renderer.setAnimationLoop(null);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      geometry.dispose();
      material.dispose();
      dot.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div className="hero-particles" ref={holder} aria-hidden="true" />;
}
