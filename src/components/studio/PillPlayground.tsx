"use client";

import { useEffect, useRef, useState } from "react";
import Matter from "matter-js";
import { usePlayfulStudio } from "@/components/studio/PlayfulStudioProvider";

const INITIAL_LABELS = [
  "Next.js",
  "Mobile Apps",
  "UI/UX Design",
  "TypeScript",
  "AI & Automation",
  "360° Craft",
  "Cloud & DNS",
  "CRM & Chatbots",
  "SEO & Growth",
  "Speed 100",
  "✦ Spark",
  "Swiss Grid",
];

const EXTRA_LABELS = [
  "Playful",
  "60fps",
  "Clean Code",
  "Tactile",
  "Node.js",
  "Hostinger",
];

type PillEntry = {
  el: HTMLDivElement;
  body: Matter.Body;
  w: number;
  h: number;
  tx: number;
  ty: number;
};

export function PillPlayground() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<Matter.Engine | null>(null);
  const pillsRef = useRef<PillEntry[]>([]);
  const zeroGRef = useRef(false);
  const tidyRef = useRef(false);

  const [zeroG, setZeroG] = useState(false);
  const [tidyMode, setTidyMode] = useState(false);

  const { playPop, showToast } = usePlayfulStudio();
  const playPopRef = useRef(playPop);
  playPopRef.current = playPop;

  function spawnPill(
    label: string,
    x: number | null,
    y: number | null,
    styleType: "paper" | "ink" | "accent"
  ) {
    const stage = stageRef.current;
    const engine = engineRef.current;
    if (!stage || !engine) return;

    const el = document.createElement("div");
    el.className = "phys-pill";
    el.textContent = label;

    if (styleType === "ink") {
      el.style.backgroundColor = "#111111";
      el.style.color = "#FAF9F6";
    } else if (styleType === "accent") {
      el.style.backgroundColor = "var(--accent)";
      el.style.color = "#FAF9F6";
    } else {
      el.style.backgroundColor = "#FAF9F6";
      el.style.color = "#111111";
    }

    stage.appendChild(el);
    const w = el.offsetWidth;
    const h = el.offsetHeight;

    const sw = stage.clientWidth;
    const px =
      x ?? Math.max(w / 2 + 20, Math.min(sw - w / 2 - 20, 60 + Math.random() * Math.max(40, sw - 120)));
    const py = y ?? 54 + Math.random() * 70;

    const body = Matter.Bodies.rectangle(px, py, w, h, {
      chamfer: { radius: Math.floor(h / 2) },
      restitution: 0.45,
      friction: 0.15,
      frictionAir: 0.015,
      density: 0.002,
      angle: (Math.random() - 0.5) * 0.25,
    });

    Matter.Body.setVelocity(body, {
      x: (Math.random() - 0.5) * 3,
      y: (Math.random() - 0.5) * 1.5,
    });

    Matter.Composite.add(engine.world, body);
    pillsRef.current.push({ el, body, w, h, tx: px, ty: py });
  }

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const engine = Matter.Engine.create({
      gravity: { x: 0, y: 1, scale: 0.001 },
    });
    engineRef.current = engine;

    const sw = stage.clientWidth;
    const sh = stage.clientHeight;
    const wallT = 60;
    const pad = 10;

    const walls = [
      // Bottom
      Matter.Bodies.rectangle(sw / 2, sh - pad + wallT / 2, sw + wallT * 2, wallT, {
        isStatic: true,
        restitution: 0.4,
      }),
      // Top
      Matter.Bodies.rectangle(sw / 2, pad - wallT / 2, sw + wallT * 2, wallT, {
        isStatic: true,
        restitution: 0.4,
      }),
      // Left
      Matter.Bodies.rectangle(pad - wallT / 2, sh / 2, wallT, sh + wallT * 2, {
        isStatic: true,
        restitution: 0.4,
      }),
      // Right
      Matter.Bodies.rectangle(sw - pad + wallT / 2, sh / 2, wallT, sh + wallT * 2, {
        isStatic: true,
        restitution: 0.4,
      }),
    ];
    Matter.Composite.add(engine.world, walls);

    // Mouse / touch drag-and-flick constraint
    const mouse = Matter.Mouse.create(stage);
    const mouseWithEvents = mouse as Matter.Mouse & {
      mousewheel?: (e: Event) => void;
    };
    if (mouseWithEvents.mousewheel) {
      stage.removeEventListener("wheel", mouseWithEvents.mousewheel);
      stage.removeEventListener("mousewheel", mouseWithEvents.mousewheel);
      stage.removeEventListener("DOMMouseScroll", mouseWithEvents.mousewheel);
    }

    const mouseConstraint = Matter.MouseConstraint.create(engine, {
      mouse,
      constraint: {
        stiffness: 0.22,
      },
    });
    Matter.Composite.add(engine.world, mouseConstraint);

    Matter.Events.on(mouseConstraint, "startdrag", () => {
      if (tidyRef.current) {
        tidyRef.current = false;
        setTidyMode(false);
        engine.gravity.y = zeroGRef.current ? 0 : 1;
        pillsRef.current.forEach((p) => {
          Matter.Body.setStatic(p.body, false);
        });
      }
      playPopRef.current(520, 0.05);
    });

    pillsRef.current = [];
    INITIAL_LABELS.forEach((lbl, i) => {
      const style = lbl.includes("Spark")
        ? "accent"
        : i % 5 === 0
        ? "ink"
        : "paper";
      spawnPill(lbl, null, 56 + (i % 3) * 48, style);
    });

    Matter.Events.on(engine, "afterUpdate", () => {
      const list = pillsRef.current;
      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        if (tidyRef.current) {
          const nx = p.body.position.x + (p.tx - p.body.position.x) * 0.16;
          const ny = p.body.position.y + (p.ty - p.body.position.y) * 0.16;
          const na = p.body.angle + (0 - p.body.angle) * 0.18;
          Matter.Body.setPosition(p.body, { x: nx, y: ny });
          Matter.Body.setAngle(p.body, na);
        }
        const x = p.body.position.x - p.w / 2;
        const y = p.body.position.y - p.h / 2;
        p.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(
          1
        )}px, 0) rotate(${p.body.angle.toFixed(3)}rad)`;
      }
    });

    const runner = Matter.Runner.create();
    Matter.Runner.run(runner, engine);

    const onResize = () => {
      if (!stageRef.current) return;
      const nw = stageRef.current.clientWidth;
      const nh = stageRef.current.clientHeight;
      Matter.Body.setPosition(walls[0], { x: nw / 2, y: nh - pad + wallT / 2 });
      Matter.Body.setPosition(walls[1], { x: nw / 2, y: pad - wallT / 2 });
      Matter.Body.setPosition(walls[2], { x: pad - wallT / 2, y: nh / 2 });
      Matter.Body.setPosition(walls[3], { x: nw - pad + wallT / 2, y: nh / 2 });
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      Matter.Runner.stop(runner);
      Matter.Composite.clear(engine.world, false);
      Matter.Engine.clear(engine);
      pillsRef.current.forEach((p) => p.el.remove());
      pillsRef.current = [];
      engineRef.current = null;
    };
  }, []);

  function handleDropPill() {
    const stage = stageRef.current;
    const engine = engineRef.current;
    if (!stage || !engine) return;
    if (pillsRef.current.length >= 22) {
      showToast("Playground is full! Toss them around.");
      return;
    }
    if (tidyRef.current) {
      tidyRef.current = false;
      setTidyMode(false);
      engine.gravity.y = zeroGRef.current ? 0 : 1;
      pillsRef.current.forEach((p) => Matter.Body.setStatic(p.body, false));
    }
    const label = EXTRA_LABELS[Math.floor(Math.random() * EXTRA_LABELS.length)];
    const style =
      Math.random() > 0.65 ? "accent" : Math.random() > 0.5 ? "ink" : "paper";
    spawnPill(
      label,
      stage.clientWidth / 2 + (Math.random() - 0.5) * 140,
      48,
      style
    );
    playPop(600, 0.07);
  }

  function handleZeroG() {
    const engine = engineRef.current;
    if (!engine) return;
    const next = !zeroGRef.current;
    zeroGRef.current = next;
    tidyRef.current = false;
    setZeroG(next);
    setTidyMode(false);
    engine.gravity.y = next ? 0 : 1;

    pillsRef.current.forEach((p) => {
      Matter.Body.setStatic(p.body, false);
      if (next) {
        Matter.Body.setVelocity(p.body, {
          x: (Math.random() - 0.5) * 4,
          y: -2 - Math.random() * 3,
        });
      }
    });
    playPop(next ? 700 : 420, 0.08);
  }

  function handleTidyGrid() {
    const stage = stageRef.current;
    const engine = engineRef.current;
    if (!stage || !engine) return;
    const next = !tidyRef.current;
    tidyRef.current = next;
    setTidyMode(next);

    if (next) {
      engine.gravity.y = 0;
      const sw = stage.clientWidth;
      const padX = 28;
      const gapX = 12;
      const gapY = 12;
      let cx = padX;
      let cy = 54;
      pillsRef.current.forEach((p) => {
        Matter.Body.setVelocity(p.body, { x: 0, y: 0 });
        Matter.Body.setAngularVelocity(p.body, 0);
        Matter.Body.setStatic(p.body, true);
        if (cx + p.w > sw - padX) {
          cx = padX;
          cy += p.h + gapY;
        }
        p.tx = cx + p.w / 2;
        p.ty = cy + p.h / 2;
        cx += p.w + gapX;
      });
    } else {
      engine.gravity.y = zeroGRef.current ? 0 : 1;
      pillsRef.current.forEach((p) => Matter.Body.setStatic(p.body, false));
    }
    playPop(560, 0.07);
  }

  return (
    <section id="playground" className="hairline-t py-16 sm:py-24">
      <div className="container-swiss">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-heading text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
            Playground
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDropPill}
              className="pill px-4 py-2 text-xs font-medium"
            >
              Drop pill +
            </button>
            <button
              type="button"
              onClick={handleZeroG}
              className={`pill px-4 py-2 text-xs font-medium ${
                zeroG ? "pill-ink" : ""
              }`}
            >
              Zero-G
            </button>
            <button
              type="button"
              onClick={handleTidyGrid}
              className={`pill px-4 py-2 text-xs font-medium ${
                tidyMode ? "pill-ink" : ""
              }`}
            >
              Tidy Grid
            </button>
          </div>
        </div>

        <div
          ref={stageRef}
          className="relative h-[340px] w-full select-none overflow-hidden rounded-[28px] bg-surface sm:h-[360px]"
        >
          <span className="pointer-events-none absolute top-4 left-5 font-mono text-[10px] text-muted/50">
            +
          </span>
          <span className="pointer-events-none absolute top-4 right-5 font-mono text-[10px] text-muted/50">
            +
          </span>
          <span className="pointer-events-none absolute bottom-4 left-5 font-mono text-[10px] text-muted/50">
            +
          </span>
          <span className="pointer-events-none absolute right-5 bottom-4 font-mono text-[10px] text-muted/50">
            +
          </span>
        </div>
      </div>
    </section>
  );
}
