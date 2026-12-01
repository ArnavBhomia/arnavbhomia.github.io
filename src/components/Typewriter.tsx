"use client";

import { useEffect, useState } from "react";

type State = { word: number; chars: number; deleting: boolean };

// Types, pauses, deletes, moves to the next word. Screen readers get the full list.
export default function Typewriter({ words, pause = 2600 }: { words: string[]; pause?: number }) {
  const [s, setS] = useState<State>({ word: 0, chars: words[0].length, deleting: false });
  const current = words[s.word];
  const done = !s.deleting && s.chars === current.length;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = setTimeout(() => setS((p) => ({ word: (p.word + 1) % words.length, chars: words[(p.word + 1) % words.length].length, deleting: false })), pause + 1500);
      return () => clearTimeout(id);
    }
    const delay = done ? pause : s.deleting ? 420 / current.length : 760 / current.length;
    const id = setTimeout(() => {
      setS((p) => {
        const w = words[p.word];
        if (!p.deleting && p.chars === w.length) return { ...p, deleting: true };
        if (p.deleting && p.chars === 0) return { word: (p.word + 1) % words.length, chars: 0, deleting: false };
        return { ...p, chars: p.chars + (p.deleting ? -1 : 1) };
      });
    }, delay);
    return () => clearTimeout(id);
  }, [s, done, current, words, pause]);

  return (
    <span className="whitespace-nowrap">
      <span className="sr-only">{words.join(", ")}</span>
      <span aria-hidden className="font-normal text-fg">
        {current.slice(0, s.chars)}
        <span
          className={`ml-[2px] inline-block h-[1em] w-[2px] -translate-y-[0.08em] bg-fg align-middle transition-opacity duration-300 ${done ? "opacity-0" : "opacity-100 animate-pulse"}`}
        />
      </span>
    </span>
  );
}
