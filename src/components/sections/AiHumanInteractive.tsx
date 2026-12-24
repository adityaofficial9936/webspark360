"use client";

import Image from "next/image";
import { useRef, useState } from "react";

export function AiHumanInteractive() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setTilt({
      x: (0.5 - ny) * 10,
      y: (nx - 0.5) * 12,
    });
  }

  function handleMouseLeave() {
    setHovered(false);
    setTilt({ x: 0, y: 0 });
  }

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative mx-auto w-full max-w-[600px] select-none"
    >
      {/* Ambient neural pulse around the AI brain on hover (no card/box) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute left-[24%] top-[24%] h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-2xl transition-all duration-700 ${
          hovered ? "scale-125 opacity-100 animate-pulse" : "scale-75 opacity-0"
        }`}
      />

      {/* Smooth 3D tilt + lift on hover */}
      <div
        className="relative transition-transform duration-500 ease-out will-change-transform motion-reduce:transform-none"
        style={{
          transform: hovered
            ? `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateY(-6px) scale(1.03)`
            : "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px) scale(1)",
        }}
      >
        <Image
          src="/images/ai-human.webp"
          alt="AI workflow automation and chatbot illustration for growing businesses"
          width={1024}
          height={582}
          sizes="(min-width: 1024px) 540px, 100vw"
          loading="lazy"
          className={`h-auto w-full mix-blend-multiply transition-all duration-500 ${
            hovered ? "brightness-105 contrast-105 drop-shadow-[0_16px_28px_rgba(37,99,235,0.2)]" : ""
          }`}
        />
      </div>
    </div>
  );
}
