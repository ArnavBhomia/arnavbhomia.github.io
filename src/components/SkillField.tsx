"use client";

import { animate, useInView, type AnimationPlaybackControls } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";
import { tools } from "@/lib/content";

// Apple Watch-style app field. A virtual cursor glides from icon to icon on its own:
// icons near it swell (fisheye) and the one it rests on shows its name.
// Hovering, tapping or tabbing to an icon takes over; the tour resumes afterwards.

// Serpentine path through the honeycomb, row by row.
const ORDER = ["Python", "AWS", "GitHub", "Figma", "PostgreSQL", "Google Analytics", "Azure DevOps", "Lovable", "Excel", "Git", "Google Colab", "Postman", "Gemini", "Codespaces"];
const tour = ORDER.map((n) => tools.findIndex((t) => t.name === n)).filter((i) => i >= 0);

const DWELL = 1400; // ms resting on each icon
const GLIDE = 0.9; // s between icons
const EASE = [0.45, 0, 0.2, 1] as const;

export default function SkillField() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [step, setStep] = useState(0); // position in `tour`
  const [fp, setFp] = useState({ x: tools[tour[0]].x, y: tools[tour[0]].y }); // focus point, in %
  const [moving, setMoving] = useState(false);
  const [paused, setPaused] = useState(false);
  const fpRef = useRef(fp);
  const glide = useRef<AnimationPlaybackControls | undefined>(undefined);
  const resume = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const moveTo = (i: number, duration: number, done?: () => void) => {
    glide.current?.stop();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const from = fpRef.current;
    const to = { x: tools[i].x, y: tools[i].y };
    setMoving(true);
    glide.current = animate(0, 1, {
      duration: reduce ? 0 : duration,
      ease: EASE,
      onUpdate: (v) => {
        const p = { x: from.x + (to.x - from.x) * v, y: from.y + (to.y - from.y) * v };
        fpRef.current = p;
        setFp(p);
      },
      onComplete: () => { setMoving(false); done?.(); },
    });
    return glide.current;
  };

  // The automatic tour: rest, then glide to the next icon.
  useEffect(() => {
    if (!inView || paused) return;
    let ctl: AnimationPlaybackControls | undefined;
    const t = setTimeout(() => {
      const next = (step + 1) % tour.length;
      ctl = moveTo(tour[next], GLIDE, () => setStep(next));
    }, DWELL);
    // Stop only this tour's own glide, never a glide the visitor just started.
    return () => { clearTimeout(t); if (ctl && ctl === glide.current) { ctl.stop(); setMoving(false); } };
  }, [step, inView, paused]);

  useEffect(() => () => clearTimeout(resume.current), []);

  // Visitor takes over: jump the cursor to their icon and hold the tour.
  const takeOver = (i: number, resumeAfter?: number) => {
    clearTimeout(resume.current);
    setPaused(true);
    const s = tour.indexOf(i);
    moveTo(i, 0.35, () => setStep(s));
    if (resumeAfter) resume.current = setTimeout(() => setPaused(false), resumeAfter);
  };

  const radius = Math.min(150, Math.max(70, size.w * 0.2));
  const scaleFor = (tx: number, ty: number) => {
    if (!size.w) return 1;
    const d = Math.hypot(((tx - fp.x) / 100) * size.w, ((ty - fp.y) / 100) * size.h);
    return 1 + 0.5 * Math.max(0, 1 - d / radius);
  };
  const current = tour[step];

  return (
    <div
      ref={ref}
      onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
      className="relative mx-auto h-[300px] w-full max-w-3xl md:h-[380px]"
      role="list"
      aria-label="Tools I use"
    >
      {tools.map((t, i) => {
        const s = scaleFor(t.x, t.y);
        const on = i === current && !moving;
        return (
          <button
            key={t.name}
            type="button"
            role="listitem"
            aria-label={t.name}
            onPointerEnter={(e) => e.pointerType === "mouse" && takeOver(i)}
            onClick={() => takeOver(i, 3000)}
            onFocus={() => takeOver(i)}
            onBlur={() => setPaused(false)}
            style={{ left: `${t.x}%`, top: `${t.y}%`, transform: `translate(-50%, -50%) scale(${s})`, zIndex: Math.round(s * 10) }}
            className="absolute flex h-11 w-11 items-center justify-center rounded-full bg-white p-2.5 shadow-lg shadow-black/10 ring-1 ring-black/5 md:h-16 md:w-16 md:p-3.5 dark:shadow-black/40"
          >
            <img src={asset(t.src)} alt="" width={36} height={36} loading="lazy" className="h-full w-full object-contain" />
            <span
              aria-hidden
              className={`pointer-events-none absolute left-1/2 top-full mt-1.5 whitespace-nowrap text-[11px] font-medium tracking-wide text-fg transition-opacity duration-300 ${on ? "opacity-100" : "opacity-0"}`}
              style={{ transform: `translateX(-50%) scale(${1 / s})`, transformOrigin: "top center" }}
            >
              {t.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}
