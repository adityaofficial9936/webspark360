"use client";

import { useEffect, useRef } from "react";

interface NodePoint {
  lat: number;
  lon: number;
  color: string;
}

const GLOBE_NODES: NodePoint[] = [
  { lat: 28.5, lon: 77.4, color: "#60A5FA" }, // Noida, India
  { lat: 19.0, lon: 72.8, color: "#38BDF8" }, // Mumbai
  { lat: 12.9, lon: 77.6, color: "#38BDF8" }, // Bengaluru
  { lat: 51.5, lon: -0.1, color: "#93C5FD" }, // London
  { lat: 40.7, lon: -74.0, color: "#93C5FD" }, // New York
  { lat: 25.2, lon: 55.3, color: "#60A5FA" }, // Dubai
  { lat: 1.3, lon: 103.8, color: "#38BDF8" }, // Singapore
  { lat: -33.8, lon: 151.2, color: "#93C5FD" }, // Sydney
  { lat: 35.6, lon: 139.7, color: "#60A5FA" }, // Tokyo
];

const ARCS: [number, number][] = [
  [0, 5],
  [0, 6],
  [0, 3],
  [0, 4],
  [0, 8],
  [1, 2],
  [5, 3],
  [6, 7],
];

// Simple stylized landmass check so the globe reads unmistakably as Earth
function isLand(lat: number, lon: number): boolean {
  // North America
  if (lat > 25 && lat < 70 && lon > -130 && lon < -65) return true;
  if (lat > 12 && lat < 30 && lon > -110 && lon < -80) return true;
  // South America
  if (lat > -52 && lat < 12 && lon > -78 && lon < -38 && lon < -35 - (lat < -15 ? (-15 - lat) * 0.45 : 0)) return true;
  // Europe
  if (lat > 38 && lat < 70 && lon > -10 && lon < 40) return true;
  // Africa
  if (lat > -34 && lat < 35 && lon > -16 && lon < 50 && !(lat < 5 && lon < 8)) return true;
  // Asia
  if (lat > 12 && lat < 72 && lon > 38 && lon < 145) return true;
  if (lat > 8 && lat < 32 && lon > 68 && lon < 90) return true; // India
  // Australia
  if (lat > -38 && lat < -12 && lon > 114 && lon < 152) return true;
  return false;
}

export function EarthGlobe3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 440;
    let height = 440;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const parent = canvas.parentElement;
      const size = parent ? Math.min(parent.clientWidth, 460) : 420;
      width = Math.max(260, size);
      height = width;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // Precompute sphere surface dots
    const dotCount = 1400;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const spherePoints: { x: number; y: number; z: number; land: boolean }[] = [];

    for (let i = 0; i < dotCount; i++) {
      const y = 1 - (i / (dotCount - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;
      const lat = (Math.asin(y) * 180) / Math.PI;
      const lon = (Math.atan2(z, x) * 180) / Math.PI;
      spherePoints.push({ x, y, z, land: isLand(lat, lon) });
    }

    const toVec = (lat: number, lon: number) => {
      const phi = (lat * Math.PI) / 180;
      const lam = (lon * Math.PI) / 180;
      return {
        x: Math.cos(phi) * Math.cos(lam),
        y: Math.sin(phi),
        z: Math.cos(phi) * Math.sin(lam),
      };
    };

    const nodeVecs = GLOBE_NODES.map((n) => ({ ...n, ...toVec(n.lat, n.lon) }));

    let rotY = -1.1; // Start oriented toward India / Asia / Europe
    let targetTiltX = 0.28;
    let tiltX = 0.28;
    let rafId = 0;
    let time = 0;
    let inView = true;
    let running = false;

    const onPointerMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      targetTiltX = 0.28 + ny * 0.45;
      rotY += nx * 0.008;
    };
    canvas.addEventListener("mousemove", onPointerMove);

    const project = (vx: number, vy: number, vz: number, ry: number, rx: number, radius: number, cx: number, cy: number) => {
      // Rotate around Y
      const x1 = vx * Math.cos(ry) - vz * Math.sin(ry);
      const z1 = vx * Math.sin(ry) + vz * Math.cos(ry);
      // Rotate around X
      const y2 = vy * Math.cos(rx) - z1 * Math.sin(rx);
      const z2 = vy * Math.sin(rx) + z1 * Math.cos(rx);
      return {
        x: cx + x1 * radius,
        y: cy - y2 * radius,
        z: z2,
      };
    };

    const draw = () => {
      time += 0.015;
      if (!prefersReduced) {
        rotY += 0.0038;
      }
      tiltX += (targetTiltX - tiltX) * 0.06;

      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const radius = width * 0.36;

      // Outer atmospheric glow
      const atmoGrad = ctx.createRadialGradient(cx, cy, radius * 0.72, cx, cy, radius * 1.32);
      atmoGrad.addColorStop(0, "rgba(27, 103, 178, 0.28)");
      atmoGrad.addColorStop(0.55, "rgba(56, 189, 248, 0.14)");
      atmoGrad.addColorStop(1, "rgba(11, 18, 32, 0)");
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.32, 0, Math.PI * 2);
      ctx.fillStyle = atmoGrad;
      ctx.fill();

      // Core dark-blue glassy sphere
      const sphereGrad = ctx.createRadialGradient(
        cx - radius * 0.32,
        cy - radius * 0.32,
        radius * 0.08,
        cx,
        cy,
        radius
      );
      sphereGrad.addColorStop(0, "rgba(37, 99, 235, 0.36)");
      sphereGrad.addColorStop(0.55, "rgba(15, 29, 58, 0.92)");
      sphereGrad.addColorStop(1, "rgba(7, 13, 27, 0.98)");
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = sphereGrad;
      ctx.fill();

      // Crisp bright rim border
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = "rgba(96, 165, 250, 0.42)";
      ctx.stroke();

      // Subtle latitude rings
      ctx.lineWidth = 0.7;
      for (let lat = -60; lat <= 60; lat += 30) {
        const phi = (lat * Math.PI) / 180;
        const rLat = Math.cos(phi);
        const yLat = Math.sin(phi);
        ctx.beginPath();
        let started = false;
        for (let lon = 0; lon <= 360; lon += 6) {
          const lam = (lon * Math.PI) / 180;
          const p = project(rLat * Math.cos(lam), yLat, rLat * Math.sin(lam), rotY, tiltX, radius, cx, cy);
          if (p.z > -0.1) {
            if (!started) {
              ctx.moveTo(p.x, p.y);
              started = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          } else {
            started = false;
          }
        }
        ctx.strokeStyle = "rgba(147, 197, 253, 0.12)";
        ctx.stroke();
      }

      // Draw Earth dots (ocean subtle, land bright)
      for (let i = 0; i < spherePoints.length; i++) {
        const sp = spherePoints[i];
        const p = project(sp.x, sp.y, sp.z, rotY, tiltX, radius, cx, cy);
        if (p.z <= -0.15) continue;

        const depth = (p.z + 1) / 2;
        if (sp.land) {
          ctx.fillStyle = `rgba(147, 197, 253, ${0.3 + depth * 0.68})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.3 + depth * 1.15, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(59, 130, 246, ${0.06 + depth * 0.14})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 0.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw connection arcs between hubs
      for (const [aIdx, bIdx] of ARCS) {
        const a = nodeVecs[aIdx];
        const b = nodeVecs[bIdx];
        const pa = project(a.x, a.y, a.z, rotY, tiltX, radius, cx, cy);
        const pb = project(b.x, b.y, b.z, rotY, tiltX, radius, cx, cy);
        if (pa.z < -0.1 && pb.z < -0.1) continue;

        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        const mz = (a.z + b.z) / 2;
        const mLen = Math.hypot(mx, my, mz) || 1;
        const lift = 1.24;
        const pm = project((mx / mLen) * lift, (my / mLen) * lift, (mz / mLen) * lift, rotY, tiltX, radius, cx, cy);

        const grad = ctx.createLinearGradient(pa.x, pa.y, pb.x, pb.y);
        grad.addColorStop(0, "rgba(56, 189, 248, 0.15)");
        grad.addColorStop(0.5, "rgba(125, 211, 252, 0.78)");
        grad.addColorStop(1, "rgba(56, 189, 248, 0.15)");
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.quadraticCurveTo(pm.x, pm.y, pb.x, pb.y);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      // Glowing hub nodes with soft pulse
      for (let i = 0; i < nodeVecs.length; i++) {
        const n = nodeVecs[i];
        const p = project(n.x, n.y, n.z, rotY, tiltX, radius, cx, cy);
        if (p.z < -0.05) continue;
        const pulse = 1 + Math.sin(time * 2.5 + i * 1.1) * 0.45;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4.5 * pulse, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(56, 189, 248, 0.28)";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2);
        ctx.fillStyle = "#FFFFFF";
        ctx.fill();
      }

      // Clean orbital ring around the globe
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.28);
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.22, radius * 0.34, 0, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(96, 165, 250, 0.3)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Orbiting bright satellite dot
      const satAngle = time * 0.9;
      const sx = Math.cos(satAngle) * radius * 1.22;
      const sy = Math.sin(satAngle) * radius * 0.34;
      ctx.beginPath();
      ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = "#7DD3FC";
      ctx.shadowColor = "#38BDF8";
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.restore();

      if (!prefersReduced && inView && !document.hidden) {
        rafId = requestAnimationFrame(draw);
      } else {
        running = false;
      }
    };

    const startLoop = () => {
      if (running || prefersReduced || !inView || document.hidden) return;
      running = true;
      rafId = requestAnimationFrame(draw);
    };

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

    const onVisChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        running = false;
      } else if (inView) {
        startLoop();
      }
    };
    document.addEventListener("visibilitychange", onVisChange);

    if (!prefersReduced) {
      startLoop();
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisChange);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("mousemove", onPointerMove);
    };
  }, []);

  return (
    <div className="relative mx-auto flex w-full max-w-[460px] items-center justify-center">
      <canvas
        ref={canvasRef}
        aria-label="Interactive 3D rotating Earth globe representing global client delivery"
        className="block h-auto w-full cursor-grab active:cursor-grabbing"
      />
    </div>
  );
}
