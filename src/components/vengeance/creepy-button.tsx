"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface CreepyButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  className?: string;
  coverClassName?: string;
}

type Coords = {
  x: number;
  y: number;
};

export const CreepyButton = ({
  children,
  className,
  coverClassName,
  onClick,
  ...props
}: CreepyButtonProps) => {
  const eyesRef = useRef<HTMLSpanElement>(null);
  const [eyeCoords, setEyeCoords] = useState<Coords>({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const updateEyes = (e: React.MouseEvent | React.TouchEvent) => {
    const userEvent =
      "touches" in e
        ? (e as React.TouchEvent).touches[0]
        : (e as React.MouseEvent);

    if (!eyesRef.current || !userEvent) return;

    const eyesRect = eyesRef.current.getBoundingClientRect();
    const eyesCenter = {
      x: eyesRect.left + eyesRect.width / 2,
      y: eyesRect.top + eyesRect.height / 2,
    };

    const dx = userEvent.clientX - eyesCenter.x;
    const dy = userEvent.clientY - eyesCenter.y;
    const angle = Math.atan2(-dy, dx) + Math.PI / 2;

    const visionRangeX = 180;
    const visionRangeY = 75;
    const distance = Math.hypot(dx, dy);

    const x =
      (Math.sin(angle) * Math.min(distance, visionRangeX)) / visionRangeX;
    const y =
      (Math.cos(angle) * Math.min(distance, visionRangeY)) / visionRangeY;

    setEyeCoords({ x, y });
  };

  const resetEyes = () => {
    setEyeCoords({ x: 0, y: 0 });
    setIsHovered(false);
  };

  const pupilStyle = {
    transform: `translate(calc(-50% + ${eyeCoords.x * 50}%), calc(-50% + ${
      eyeCoords.y * 50
    }%))`,
  };

  return (
    <button
      className={cn(
        "group relative min-w-[9em] cursor-pointer select-none rounded-full bg-ink outline-none",
        "focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2",
        className
      )}
      onClick={onClick}
      onMouseMove={(e) => {
        updateEyes(e);
        setIsHovered(true);
      }}
      onTouchMove={updateEyes}
      onMouseLeave={resetEyes}
      onFocus={() => setIsHovered(true)}
      onBlur={() => setIsHovered(false)}
      {...props}
    >
      {/* Eyes Container */}
      <span
        ref={eyesRef}
        className="pointer-events-none absolute right-[1.15em] bottom-[0.55em] z-0 flex h-[0.75em] items-center gap-[0.375em]"
      >
        <motion.span
          className="relative w-[0.75em] overflow-hidden rounded-full bg-paper"
          animate={{ height: ["0.75em", "0.75em", "0em", "0.75em"] }}
          transition={{
            duration: 3,
            times: [0, 0.92, 0.96, 1],
            repeat: Infinity,
            ease: "linear",
          }}
        >
          <span
            className="absolute top-1/2 left-1/2 h-[0.375em] w-[0.375em] rounded-full bg-ink transition-transform duration-75 ease-out"
            style={pupilStyle}
          />
        </motion.span>
        <motion.span
          className="relative w-[0.75em] overflow-hidden rounded-full bg-paper"
          animate={{ height: ["0.75em", "0.75em", "0em", "0.75em"] }}
          transition={{
            duration: 3,
            times: [0, 0.92, 0.96, 1],
            repeat: Infinity,
            ease: "linear",
          }}
        >
          <span
            className="absolute top-1/2 left-1/2 h-[0.375em] w-[0.375em] rounded-full bg-ink transition-transform duration-75 ease-out"
            style={pupilStyle}
          />
        </motion.span>
      </span>

      {/* Button Cover */}
      <motion.span
        className={cn(
          "absolute inset-0 flex origin-[1.25em_50%] items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper",
          coverClassName
        )}
        animate={{
          rotate: isHovered ? -10 : 0,
        }}
        transition={{
          type: "spring",
          stiffness: 300,
          damping: 20,
          mass: 0.8,
        }}
      >
        {children}
      </motion.span>

      {/* Size placeholder */}
      <span className="flex min-w-[9em] items-center justify-center gap-2 px-5 py-3 text-sm font-semibold opacity-0">
        {children}
      </span>
    </button>
  );
};

export default CreepyButton;
