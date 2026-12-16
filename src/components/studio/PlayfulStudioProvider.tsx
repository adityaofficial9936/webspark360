"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

export const ACCENT_MOODS = [
  { hex: "#FF4D2A", name: "Vermilion" },
  { hex: "#2563EB", name: "Cobalt" },
  { hex: "#16A34A", name: "Matcha" },
  { hex: "#EA580C", name: "Tangerine" },
  { hex: "#111111", name: "Pure Ink" },
] as const;

type SparkParticle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
};

type StudioContextValue = {
  sparksCount: number;
  incrementSparks: (n?: number) => void;
  soundEnabled: boolean;
  toggleSound: () => void;
  playPop: (freq?: number, duration?: number) => void;
  emitSparks: (x: number, y: number, count?: number) => void;
  showToast: (msg: string) => void;
  accentIdx: number;
  setAccentByIndex: (idx: number) => void;
  accentHex: string;
};

const StudioContext = createContext<StudioContextValue | null>(null);

const NOOP_CTX: StudioContextValue = {
  sparksCount: 0,
  incrementSparks: () => {},
  soundEnabled: false,
  toggleSound: () => {},
  playPop: () => {},
  emitSparks: () => {},
  showToast: () => {},
  accentIdx: 0,
  setAccentByIndex: () => {},
  accentHex: ACCENT_MOODS[0].hex,
};

export function usePlayfulStudio() {
  return useContext(StudioContext) ?? NOOP_CTX;
}

export function PlayfulStudioProvider({ children }: { children: ReactNode }) {
  const [sparksCount, setSparksCount] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [accentIdx, setAccentIdx] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<SparkParticle[]>([]);
  const rafRef = useRef<number | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const soundEnabledRef = useRef(false);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const playPop = useCallback((freq = 420, duration = 0.08, force = false) => {
    if (!soundEnabledRef.current && !force) return;
    if (typeof window === "undefined") return;
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtxRef.current) audioCtxRef.current = new Ctx();
    const ctx = audioCtxRef.current;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.45, ctx.currentTime + duration);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEnabledRef.current = next;
      if (next) playPop(580, 0.09, true);
      return next;
    });
  }, [playPop]);

  const incrementSparks = useCallback((n = 1) => {
    setSparksCount((c) => c + n);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMsg(null);
    }, 2200);
  }, []);

  const setAccentByIndex = useCallback((idx: number) => {
    const normalized = ((idx % ACCENT_MOODS.length) + ACCENT_MOODS.length) % ACCENT_MOODS.length;
    setAccentIdx(normalized);
    if (typeof document !== "undefined") {
      document.documentElement.style.setProperty("--accent", ACCENT_MOODS[normalized].hex);
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("resize", resize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const animateSparks = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const list = particlesRef.current;
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.14;
      p.life -= 0.025;
      if (p.life <= 0) {
        list.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0.5, p.size * p.life), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (list.length > 0) {
      rafRef.current = requestAnimationFrame(animateSparks);
    } else {
      rafRef.current = null;
    }
  }, []);

  const emitSparks = useCallback(
    (x: number, y: number, count = 8) => {
      if (typeof window === "undefined") return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const accent =
        getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() ||
        ACCENT_MOODS[accentIdx].hex;
      const colors = [accent, "#111111", "#78756E"];
      const wasEmpty = particlesRef.current.length === 0;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const speed = 2.2 + Math.random() * 4.5;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          size: 2.2 + Math.random() * 2.5,
          color: colors[i % colors.length],
          life: 1,
        });
      }
      if (wasEmpty) {
        rafRef.current = requestAnimationFrame(animateSparks);
      }
    },
    [accentIdx, animateSparks]
  );

  return (
    <StudioContext.Provider
      value={{
        sparksCount,
        incrementSparks,
        soundEnabled,
        toggleSound,
        playPop,
        emitSparks,
        showToast,
        accentIdx,
        setAccentByIndex,
        accentHex: ACCENT_MOODS[accentIdx].hex,
      }}
    >
      {children}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[100]"
      />
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed bottom-6 left-1/2 z-[110] flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-5 py-2.5 font-mono text-xs tracking-wide text-paper transition-all duration-300 ${
          toastMsg ? "translate-y-0 opacity-100" : "translate-y-20 opacity-0"
        }`}
      >
        <span
          className="h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: "var(--accent)" }}
        />
        <span>{toastMsg ?? ""}</span>
      </div>
    </StudioContext.Provider>
  );
}
