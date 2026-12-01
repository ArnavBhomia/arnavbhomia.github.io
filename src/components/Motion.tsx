"use client";

import { animate, motion, useInView } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";

// Blur-to-sharp reveal used by every section, so motion feels the same everywhere.
export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

// Counts up from 0 when scrolled into view. Final value is in the HTML for SEO.
export function CountUp({ value, decimals = 0, prefix = "", suffix = "" }: { value: number; decimals?: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const fmt = (n: number) => prefix + n.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;

  useEffect(() => {
    if (!inView || !ref.current || value === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    const c = animate(0, value, { duration: 1.6, ease: [0.16, 1, 0.3, 1], onUpdate: (n) => (el.textContent = fmt(n)) });
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, value]);

  return <span ref={ref}>{fmt(value)}</span>;
}

// "24 steps → 3 clicks": a 8×3 grid of dots; each row slides into one step.
export function StepCollapse({ steps }: { steps: string[] }) {
  const dots = Array.from({ length: 24 }, (_, i) => i);
  const col = (i: number) => i % 8;
  const row = (i: number) => Math.floor(i / 8);
  const targets = [16.67, 50, 83.33];

  return (
    <motion.div
      className="relative h-36 w-full select-none sm:h-40"
      initial="spread"
      whileInView="merged"
      viewport={{ once: false, amount: 0.7 }}
      aria-label={`24-step manual form replaced by 3 clicks: ${steps.join(", ")}`}
      role="img"
    >
      {dots.map((i) => {
        const lead = col(i) === 0;
        return (
          <motion.span
            key={i}
            className="absolute rounded-full bg-fg"
            style={{ translateX: "-50%", translateY: "-50%" }}
            variants={{
              spread: { left: `${8 + col(i) * 12}%`, top: `${22 + row(i) * 28}%`, width: 9, height: 9, opacity: 0.35 },
              merged: {
                left: `${targets[row(i)]}%`,
                top: "42%",
                width: lead ? 44 : 9,
                height: lead ? 44 : 9,
                opacity: lead ? 1 : 0,
              },
            }}
            transition={{ duration: 0.9, delay: 0.25 + col(i) * 0.05, ease: [0.65, 0, 0.35, 1] }}
          />
        );
      })}
      {steps.map((label, k) => (
        <motion.span
          key={label}
          className="absolute top-[42%] flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center text-sm font-semibold text-btn-fg"
          style={{ left: `${targets[k]}%` }}
          variants={{ spread: { opacity: 0 }, merged: { opacity: 1 } }}
          transition={{ duration: 0.4, delay: 1.25 }}
        >
          {k + 1}
        </motion.span>
      ))}
      {steps.map((label, k) => (
        <motion.span
          key={label + "-l"}
          className="t-meta absolute top-[78%] -translate-x-1/2 whitespace-nowrap text-muted"
          style={{ left: `${targets[k]}%` }}
          variants={{ spread: { opacity: 0, y: 6 }, merged: { opacity: 1, y: 0 } }}
          transition={{ duration: 0.4, delay: 1.35 + k * 0.08 }}
        >
          {label}
        </motion.span>
      ))}
    </motion.div>
  );
}
