"use client";

import { useEffect, useRef } from "react";

interface NodePoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  isCoral: boolean;
}

export function Hero2DBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let width = 0;
    let height = 0;
    let nodes: NodePoint[] = [];
    let mouseX = 0;
    let mouseY = 0;
    let inView = true;
    let running = false;

    function onPointerMove(e: PointerEvent) {
      if (!width || !height || !inView) return;
      mouseX = (e.clientX / width - 0.5) * 2;
      mouseY = (e.clientY / height - 0.5) * 2;
    }

    function resize() {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const maxCount = width < 640 ? 22 : 36;
      const count = Math.min(maxCount, Math.max(16, Math.floor((width * height) / 26000)));
      nodes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.48,
        vy: (Math.random() - 0.5) * 0.42,
        r: 1.8 + Math.random() * 2,
        isCoral: i % 8 === 0,
      }));
    }

    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let t = 0;
    function draw() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      // 1. Dynamic 2D layered waves with soft gradient fill
      for (let w = 0; w < 2; w++) {
        ctx.beginPath();
        const baseY = height * (w === 0 ? 0.46 : 0.72);
        const amp = w === 0 ? 34 : 26;
        const freq = w === 0 ? 0.0026 : 0.0033;
        const speed = w === 0 ? 0.014 : -0.011;

        for (let x = 0; x <= width; x += 20) {
          const y = baseY + Math.sin(x * freq + t * speed) * amp + mouseY * (w === 0 ? 10 : 6);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = w === 0 ? "rgba(96, 165, 250, 0.28)" : "rgba(59, 130, 246, 0.22)";
        ctx.lineWidth = 1.75;
        ctx.stroke();

        ctx.lineTo(width, height);
        ctx.lineTo(0, height);
        ctx.closePath();
        ctx.fillStyle = w === 0 ? "rgba(27, 103, 178, 0.07)" : "rgba(59, 130, 246, 0.05)";
        ctx.fill();
      }

      // 2. 3D Rotating Wireframe Sphere + Orbital Rings (positioned right-center)
      const cx = width * 0.72 + mouseX * 22;
      const cy = height * 0.48 + mouseY * 16;
      const radius = Math.min(width, height) * 0.38;
      const rotY = t * 0.011 + mouseX * 0.3;
      const rotX = 0.32 + mouseY * 0.18;

      // Soft ambient 3D sphere glow
      const glow = ctx.createRadialGradient(cx, cy, radius * 0.1, cx, cy, radius * 1.4);
      glow.addColorStop(0, "rgba(59, 130, 246, 0.22)");
      glow.addColorStop(0.6, "rgba(27, 103, 178, 0.08)");
      glow.addColorStop(1, "rgba(11, 18, 32, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.4, 0, Math.PI * 2);
      ctx.fill();

      const project = (x3: number, y3: number, z3: number) => {
        const cosY = Math.cos(rotY);
        const sinY = Math.sin(rotY);
        const x1 = x3 * cosY - z3 * sinY;
        const z1 = x3 * sinY + z3 * cosY;

        const cosX = Math.cos(rotX);
        const sinX = Math.sin(rotX);
        const y2 = y3 * cosX - z1 * sinX;
        const z2 = y3 * sinX + z1 * cosX;

        const perspective = 600 / (600 + z2);
        return {
          x: cx + x1 * perspective,
          y: cy + y2 * perspective,
          z: z2,
        };
      };

      // Latitude rings
      for (let lat = -60; lat <= 60; lat += 30) {
        const phi = (lat * Math.PI) / 180;
        const rLat = Math.cos(phi) * radius;
        const yLat = Math.sin(phi) * radius;
        ctx.beginPath();
        for (let lon = 0; lon <= 360; lon += 12) {
          const theta = (lon * Math.PI) / 180;
          const p = project(Math.cos(theta) * rLat, yLat, Math.sin(theta) * rLat);
          if (lon === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = "rgba(147, 197, 253, 0.34)";
        ctx.lineWidth = 1.3;
        ctx.stroke();
      }

      // Longitude rings
      for (let lon = 0; lon < 180; lon += 30) {
        const theta = (lon * Math.PI) / 180;
        ctx.beginPath();
        for (let lat = 0; lat <= 360; lat += 12) {
          const phi = (lat * Math.PI) / 180;
          const p = project(
            Math.cos(phi) * Math.cos(theta) * radius,
            Math.sin(phi) * radius,
            Math.cos(phi) * Math.sin(theta) * radius
          );
          if (lat === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = "rgba(96, 165, 250, 0.3)";
        ctx.lineWidth = 1.3;
        ctx.stroke();
      }

      // Tilted 3D Orbital Rings with bright orbiting nodes
      for (let o = 0; o < 2; o++) {
        const orbitR = radius * (o === 0 ? 1.24 : 1.38);
        const tilt = o === 0 ? 0.45 : -0.55;
        ctx.beginPath();
        for (let a = 0; a <= 360; a += 8) {
          const rad = (a * Math.PI) / 180;
          const ox = Math.cos(rad) * orbitR;
          const oy = Math.sin(rad) * orbitR * Math.sin(tilt);
          const oz = Math.sin(rad) * orbitR * Math.cos(tilt);
          const p = project(ox, oy, oz);
          if (a === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = o === 0 ? "rgba(147, 197, 253, 0.32)" : "rgba(232, 105, 74, 0.24)";
        ctx.lineWidth = 1.2;
        ctx.stroke();

        const orbAngle = t * (o === 0 ? 0.022 : -0.017) + o * 2;
        const op = project(
          Math.cos(orbAngle) * orbitR,
          Math.sin(orbAngle) * orbitR * Math.sin(tilt),
          Math.sin(orbAngle) * orbitR * Math.cos(tilt)
        );
        ctx.beginPath();
        ctx.arc(op.x, op.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = o === 0 ? "rgba(147, 197, 253, 0.95)" : "rgba(232, 105, 74, 0.95)";
        ctx.fill();
      }

      // 3. Drifting 2D constellation nodes & connections
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!prefersReduced && !document.hidden) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 155) {
            const alpha = (1 - dist / 155) * 0.24;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = `rgba(96, 165, 250, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = n.isCoral
          ? "rgba(232, 105, 74, 0.72)"
          : "rgba(147, 197, 253, 0.62)";
        ctx.fill();
      }

      t += 1;
      if (!prefersReduced && inView && !document.hidden) {
        rafId = requestAnimationFrame(draw);
      } else {
        running = false;
      }
    }

    function startLoop() {
      if (running) return;
      if (prefersReduced || !inView || document.hidden) return;
      running = true;
      rafId = requestAnimationFrame(draw);
    }

    draw();

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) {
          startLoop();
        } else {
          cancelAnimationFrame(rafId);
          running = false;
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(canvas);

    const onVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        running = false;
      } else if (inView) {
        startLoop();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    if (!prefersReduced) {
      startLoop();
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
}
