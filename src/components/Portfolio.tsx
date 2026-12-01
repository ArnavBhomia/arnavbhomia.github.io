"use client";

import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "framer-motion";
import { Check, Copy, GraduationCap, Mail, MapPin, Menu, Moon, Sun, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { about, experience, profile, projects, sections, skills, type SectionId } from "@/lib/content";
import { asset } from "@/lib/asset";
import LiquidBackground from "./LiquidBackground";
import Typewriter from "./Typewriter";
import SkillField from "./SkillField";
import ContactForm from "./ContactForm";
import { CountUp, Reveal, StepCollapse } from "./Motion";

const GitHubIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 16 16" aria-hidden><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8" /></svg>
);
const LinkedInIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 448 512" aria-hidden><path d="M100.3 448H7.4V148.9h92.9zM53.8 108.1C24.1 108.1 0 83.5 0 53.8a53.8 53.8 0 0 1 107.6 0c0 29.7-24.1 54.3-53.8 54.3zM447.9 448h-92.7V302.4c0-34.7-.7-79.2-48.3-79.2-48.3 0-55.7 37.7-55.7 76.7V448h-92.8V148.9h89.1v40.8h1.3c12.4-23.5 42.7-48.3 87.9-48.3 94 0 111.3 61.9 111.3 142.3V448z" /></svg>
);

// ---------- Theme: light by default, remembers the visitor's choice ----------
const subscribeTheme = (cb: () => void) => {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => mo.disconnect();
};
const useIsDark = () =>
  useSyncExternalStore(subscribeTheme, () => document.documentElement.classList.contains("dark"), () => false);

// ---------- Shared bits ----------
const roundBtn =
  "glass !rounded-full flex items-center justify-center text-fg transition-transform duration-300 hover:scale-105 active:scale-95";

function StatusPill({ className = "" }: { className?: string }) {
  return (
    <span className={`glass !rounded-full inline-flex items-center gap-2.5 px-3.5 py-2 ${className}`}>
      <span className="relative flex h-2 w-2">
        <span className="animate-ping-soft absolute inline-flex h-full w-full rounded-full bg-ok opacity-60" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-ok" />
      </span>
      <span className="t-meta font-medium text-muted">{profile.status}</span>
    </span>
  );
}

// Two lines trade the highlight back and forth.
function SwapLines({ lines }: { lines: readonly string[] }) {
  const reduce = useReducedMotion();
  const [lit, setLit] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setLit((v) => (v + 1) % lines.length), 2800);
    return () => clearInterval(t);
  }, [reduce, lines.length]);
  return (
    <p className="t-h2">
      {lines.map((l, i) => (
        <span key={l} className={`transition-colors duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${i === lit ? "text-fg" : "text-subtle"}`}>
          {l}{i < lines.length - 1 ? " " : ""}
        </span>
      ))}
    </p>
  );
}

// ======================================================================
export default function Portfolio() {
  const isDark = useIsDark();
  const [active, setActive] = useState<SectionId>("top");
  const [menuOpen, setMenuOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const touchOpened = useRef(false);
  const heroText = useRef<HTMLDivElement>(null);
  const heroSide = useRef<HTMLDivElement>(null);
  const [photo, setPhoto] = useState<number | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const showToast = useCallback((t: string) => {
    setToast(t);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  }, []);

  // While a nav click scrolls the page, the pill stays on the target instead of
  // flickering through every section in between.
  const navLock = useRef<string | null>(null);
  const navLockTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const go = useCallback((id: string) => {
    navLock.current = id;
    setActive(id as SectionId);
    clearTimeout(navLockTimer.current);
    navLockTimer.current = setTimeout(() => { navLock.current = null; window.dispatchEvent(new Event("scroll")); }, 1500);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const toggleTheme = useCallback(() => {
    const root = document.documentElement;
    const next = !root.classList.contains("dark");
    const apply = () => {
      root.classList.toggle("dark", next);
      try { localStorage.setItem("theme", next ? "dark" : "light"); } catch {}
    };
    root.classList.add("no-transitions");
    if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      apply();
      setTimeout(() => root.classList.remove("no-transitions"), 10);
      return;
    }
    document.startViewTransition(apply).finished.finally(() => root.classList.remove("no-transitions"));
  }, []);

  const copyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      showToast("Email copied");
    } catch {
      showToast(profile.email);
    }
  }, [showToast]);

  // Active section + shareable #hash, from scroll position: the section whose top
  // has passed 40% of the viewport. (IntersectionObserver rootMargin is ignored
  // inside cross-origin iframes, which broke the highlight in embedded previews.)
  useEffect(() => {
    let raf = 0;
    let last: SectionId | null = null;
    const compute = () => {
      raf = 0;
      const line = window.innerHeight * 0.4;
      let cur: SectionId = "top";
      for (const sec of sections) {
        const el = document.getElementById(sec.id);
        if (el && el.getBoundingClientRect().top <= line) cur = sec.id;
      }
      // At the very bottom the last section wins even if it can't reach the line.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) cur = sections[sections.length - 1].id;
      if (navLock.current) {
        if (cur !== navLock.current) return;
        navLock.current = null; // arrived
        clearTimeout(navLockTimer.current);
      }
      setActive(cur);
      if (cur !== last) {
        last = cur;
        const url = cur === "top" ? location.pathname + location.search : `#${cur}`;
        try { history.replaceState(null, "", url); } catch {}
      }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(compute); };
    compute();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Desktop/iPad landscape: size the photo so photo + buttons + pill end exactly
  // where Hey + title + tagline end. Re-fits on resize and font load.
  useEffect(() => {
    const L = heroText.current, R = heroSide.current;
    if (!L || !R) return;
    const mq = window.matchMedia("(min-width: 1024px)");
    let raf = 0;
    const fit = () => {
      raf = 0;
      if (!mq.matches) { setPhoto(null); return; }
      const circle = R.querySelector<HTMLElement>("[data-photo]");
      if (!circle) return;
      const s = circle.offsetWidth + (L.offsetHeight - R.offsetHeight);
      setPhoto(Math.round(Math.min(440, Math.max(260, s))));
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(fit); };
    const ro = new ResizeObserver(schedule);
    ro.observe(L); ro.observe(R);
    mq.addEventListener("change", schedule);
    return () => { ro.disconnect(); mq.removeEventListener("change", schedule); cancelAnimationFrame(raf); };
  }, []);

  // Keyboard: ← → between sections, Esc closes the menu
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setMenuOpen(false); return; }
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, [contenteditable]") || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const i = sections.findIndex((s) => s.id === active);
        const n = e.key === "ArrowRight" ? Math.min(i + 1, sections.length - 1) : Math.max(i - 1, 0);
        go(sections[n].id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, go]);

  // Lock page scroll under the mobile menu
  useEffect(() => {
    document.documentElement.style.overflow = menuOpen ? "hidden" : "";
  }, [menuOpen]);

  // Mobile: tap to open, or hold the button and slide onto a section
  const onTouchStart = () => { if (!menuOpen) { touchOpened.current = true; setMenuOpen(true); } };
  const onTouchMove = (e: React.TouchEvent) => {
    const t = e.touches[0];
    const el = document.elementFromPoint(t.clientX, t.clientY)?.closest("[data-tab]");
    setHovered(el?.getAttribute("data-tab") ?? null);
  };
  const onTouchEnd = () => {
    if (hovered) { go(hovered); setMenuOpen(false); touchOpened.current = false; }
    setHovered(null);
  };
  const onMenuClick = () => {
    if (touchOpened.current) { touchOpened.current = false; return; }
    setMenuOpen((v) => !v);
  };

  const navItems = sections.filter((s) => s.id !== "top");

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen w-full overflow-x-clip">
        <LiquidBackground isDark={isDark} />

        {/* ================= MOBILE MENU ================= */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
              className="fixed inset-0 z-[45] flex flex-col items-center justify-center bg-bg/80 backdrop-blur-2xl md:hidden"
              onClick={(e) => e.target === e.currentTarget && setMenuOpen(false)}
              role="dialog" aria-modal="true" aria-label="Menu"
            >
              <div className="flex w-full max-w-sm flex-col items-center gap-3 px-6" onClick={(e) => e.target === e.currentTarget && setMenuOpen(false)}>
                <span className="t-eyebrow mb-3 text-subtle">Tap or slide to select</span>
                {navItems.map((s, i) => (
                  <motion.button
                    key={s.id} data-tab={s.id} type="button"
                    initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.03 * i }}
                    onClick={() => { go(s.id); setMenuOpen(false); }}
                    className={`w-full rounded-2xl py-4 text-xl font-bold tracking-tight transition-all duration-200 ${
                      hovered === s.id || active === s.id
                        ? "scale-[1.03] bg-btn text-btn-fg shadow-xl"
                        : "border border-line bg-tile text-muted"
                    }`}
                  >
                    {s.label}
                  </motion.button>
                ))}
                <div className="mt-4 flex gap-3">
                  <a href={asset(profile.resume)} target="_blank" rel="noopener" className="chip !px-4 !py-2.5 !text-xs">Résumé</a>
                  <button type="button" onClick={copyEmail} className="chip !px-4 !py-2.5 !text-xs">Copy email</button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ================= NAV ================= */}
        <nav
          className="fixed left-1/2 top-[max(1rem,env(safe-area-inset-top))] z-50 flex w-full max-w-5xl -translate-x-1/2 items-center justify-between px-4 md:top-6 md:w-[95%] md:px-0"
          aria-label="Main"
        >
          <div className="flex w-full items-center justify-between md:glass md:!rounded-full md:py-2.5 md:pl-2.5 md:pr-2.5">
            <button
              type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}
              onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd} onClick={onMenuClick}
              className={`${roundBtn} h-11 w-11 touch-none md:hidden`}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <button type="button" onClick={() => go("top")} aria-label="Back to top" className="hidden h-10 w-10 shrink-0 overflow-hidden rounded-full ring-1 ring-line md:block">
              <img src={asset("logo.jpg")} alt="" width={40} height={40} className="h-full w-full object-cover" />
            </button>

            <ul className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 md:flex">
              {navItems.map((s) => (
                <li key={s.id}>
                  <button
                    type="button" onClick={() => go(s.id)} aria-current={active === s.id ? "true" : undefined}
                    className={`relative block rounded-full px-3.5 py-1.5 text-sm transition-[color,transform] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] lg:px-4 ${active === s.id ? "scale-110 font-medium text-fg" : "font-light text-muted hover:text-fg"}`}
                  >
                    {active === s.id && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-fg/[0.07]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                    <span className="relative">{s.label}</span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="flex items-center">
              <button type="button" onClick={toggleTheme} aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"} className={`${roundBtn} relative h-11 w-11 md:h-10 md:w-10`}>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={isDark ? "m" : "s"} initial={{ rotate: -90, scale: 0 }} animate={{ rotate: 0, scale: 1 }} exit={{ rotate: 90, scale: 0 }} transition={{ duration: 0.15 }} className="absolute">
                    {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                  </motion.span>
                </AnimatePresence>
              </button>
            </div>
          </div>
        </nav>

        <main className="relative z-10">
          {/* ================= HERO ================= */}
          <section id="top" className="section">
            <div className="shell flex flex-col items-center gap-6 sm:gap-10 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
              <div ref={heroText} className="order-2 flex w-full flex-1 flex-col items-center gap-6 text-center lg:order-1 lg:items-start lg:gap-8 lg:text-left">
                <div>
                  <motion.p className="t-lead mb-3 text-muted" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1, duration: 0.6 }}>
                    Hey, I&apos;m {profile.name}.
                  </motion.p>
                  <h1 className="t-hero flex flex-col">
                    {["Associate", "Product", "Manager"].map((w, i) => (
                      <motion.span
                        key={w}
                        className={`block pb-[0.04em] ${i === 0 ? "t-outline" : ""}`}
                        initial={{ opacity: 0, y: 24, filter: "blur(10px)" }}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        transition={{ delay: 0.15 + i * 0.1, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                      >
                        {w}
                      </motion.span>
                    ))}
                  </h1>
                </div>
                <motion.p className="t-lead max-w-lg text-muted" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.8 }}>
                  Shipping products from 0 to 1.
                  <br />
                  Bridging engineering and{" "}
                  <span className="block sm:inline"><Typewriter words={profile.typewriter} /></span>
                </motion.p>
                <HeroActions className="flex lg:hidden" onMail={copyEmail} />
              </div>

              <div ref={heroSide} className="order-1 flex shrink-0 flex-col items-center gap-8 lg:order-2 lg:gap-6">
                {/* Top of the head sits level with the "Hey" line; the head pops out above the circle. */}
                <motion.div
                  data-photo
                  style={photo ? { width: photo, height: photo } : undefined}
                  className="group relative mt-6 h-44 w-44 shrink-0 [@media(max-height:760px)]:mt-2 [@media(max-height:760px)]:h-32 [@media(max-height:760px)]:w-32 sm:h-52 sm:w-52 md:h-64 md:w-64 lg:mt-8 lg:h-[21rem] lg:w-[21rem]"
                  initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="absolute inset-0 rounded-full shadow-2xl ring-1 ring-line" style={{ background: "radial-gradient(circle at 50% 35%, var(--ring-a), var(--ring-b))" }} />
                  <div className="absolute bottom-0 left-1/2 z-20 h-[124%] w-[94%] -translate-x-1/2 [clip-path:inset(0_0_50%_0)]">
                    <img src={asset("profile-cutout.webp")} alt="" className="h-full w-full origin-bottom object-cover object-bottom transition-transform duration-500 group-hover:scale-[1.03]" />
                  </div>
                  <div className="absolute inset-0 z-10 overflow-hidden rounded-full">
                    <div className="absolute bottom-0 left-1/2 h-[124%] w-[94%] -translate-x-1/2">
                      <img src={asset("profile-cutout.webp")} alt={`Portrait of ${profile.name}`} fetchPriority="high" className="h-full w-full origin-bottom object-cover object-bottom transition-transform duration-500 group-hover:scale-[1.03]" />
                    </div>
                  </div>
                </motion.div>
                <HeroActions className="hidden lg:flex" onMail={copyEmail} />
              </div>
            </div>
          </section>

          {/* ================= ABOUT ================= */}
          <section id="about" className="section">
            <div className="shell">
              <div className="grid items-start gap-8 md:grid-cols-2 md:gap-12">
                <Reveal className="space-y-6">
                  <SwapLines lines={about.lines} />
                  <p className="t-lead text-muted">{about.blurb}</p>
                  <ol className="flex items-center gap-1.5 sm:gap-2" aria-label="How I work">
                    {about.process.map((p, i) => (
                      <li key={p} className="flex items-center gap-1.5 sm:gap-2">
                        <span className="chip !text-fg">{p}</span>
                        {i < about.process.length - 1 && <span className="text-subtle" aria-hidden>→</span>}
                      </li>
                    ))}
                  </ol>
                </Reveal>
                <div className="space-y-4">
                  <Reveal delay={0.1}>
                    <div className="glass p-6">
                      <h3 className="t-eyebrow mb-3 text-subtle">Education</h3>
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-[#0a1112] ring-1 ring-black/5">
                          <GraduationCap className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                        </span>
                        <div>
                          <p className="t-h3">{about.education.school}</p>
                          <p className="t-meta mt-1 text-muted">{about.education.degree}</p>
                          <p className="t-meta text-subtle">{about.education.minor}</p>
                        </div>
                      </div>
                      <div className="t-meta mt-4 flex items-center justify-between border-t border-line pt-4 text-subtle">
                        <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{about.education.place}</span>
                        <span>{about.education.years}</span>
                      </div>
                    </div>
                  </Reveal>
                  <Reveal delay={0.18}>
                    <div className="glass p-6">
                      <h3 className="t-eyebrow mb-4 text-subtle">Certifications</h3>
                      <ul className="space-y-3.5">
                        {about.certifications.map((c) => (
                          <li key={c.name} className="t-meta flex items-center gap-3 text-muted">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white p-1.5 ring-1 ring-black/5">
                              <img src={asset(c.icon)} alt="" width={16} height={16} loading="lazy" className="h-full w-full object-contain" />
                            </span>
                            {c.name}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </Reveal>
                </div>
              </div>
            </div>
          </section>

          {/* ================= EXPERIENCE ================= */}
          <section id="experience" className="section">
            <div className="shell">
              <Reveal>
                <article className="glass p-6 md:p-10">
                  <header className="flex flex-col gap-3 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <img src={asset(experience.logo)} alt={experience.company} width={160} height={32} className="h-7 w-auto brightness-0 md:h-9 dark:invert" />
                      <p className="t-meta mt-2 text-muted">{experience.role}</p>
                    </div>
                    <p className="t-meta flex items-center gap-1.5 text-subtle">
                      <MapPin className="h-3.5 w-3.5" /> {experience.place} · {experience.dates}
                    </p>
                  </header>

                  <div className="grid gap-8 pt-8 md:grid-cols-5 md:gap-10">
                    <div className="md:col-span-3">
                      <p className="t-eyebrow text-accent">{experience.product}</p>
                      <h3 className="t-h3 mt-2">{experience.pitch}</h3>
                      <div className="tile mt-6 px-4 pt-4">
                        <p className="t-eyebrow text-subtle">24-step form → 3 clicks</p>
                        <StepCollapse steps={experience.steps} />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 md:col-span-2 md:gap-4">
                      {experience.stats.map((s) => (
                        <div key={s.label} className="tile flex flex-col justify-between gap-3 p-4">
                          <span className="t-stat whitespace-nowrap">
                            <CountUp value={s.value} decimals={s.decimals} prefix={s.prefix} suffix={s.suffix} />
                          </span>
                          <span className="t-meta text-muted">{s.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <ul className="mt-8 flex flex-wrap gap-2">
                    {experience.tags.map((t) => <li key={t} className="chip">{t}</li>)}
                  </ul>
                </article>
              </Reveal>
            </div>
          </section>

          {/* ================= PROJECTS ================= */}
          <section id="projects" className="section">
            <div className="shell">
              <div className="grid gap-4 md:grid-cols-2 md:gap-6">
                {projects.map((p, i) => (
                  <Reveal key={p.title} delay={i * 0.08} className={p.wide ? "md:col-span-2" : ""}>
                    <a
                      href={p.href} target="_blank" rel="noopener noreferrer"
                      className={`glass group relative flex h-full flex-col gap-5 p-6 transition-transform duration-300 hover:-translate-y-1 md:p-8 ${p.wide ? "md:flex-row md:items-end md:justify-between md:gap-10" : ""}`}
                    >
                      <span className="absolute right-5 top-5 flex h-9 w-9 items-center overflow-hidden rounded-full border border-line bg-glass-strong px-2.5 shadow-sm transition-all duration-300 group-hover:w-[124px] md:right-6 md:top-6">
                        <span className="flex min-w-max items-center gap-2 text-xs font-semibold text-fg">
                          <GitHubIcon className="h-4 w-4 shrink-0" />
                          <span className="opacity-0 transition-opacity duration-200 group-hover:opacity-100">View project</span>
                        </span>
                      </span>
                      <div className={p.wide ? "md:max-w-[60%]" : ""}>
                        <p className="t-eyebrow text-subtle">{p.date}</p>
                        <h3 className="t-h3 mt-3 pr-12">{p.title}</h3>
                        <p className="t-body mt-2 text-muted">{p.line}</p>
                      </div>
                      <div className={`mt-auto flex flex-col gap-4 ${p.wide ? "md:items-end md:text-right" : ""}`}>
                        <span className="t-stat">{p.stat}</span>
                        <ul className="flex flex-wrap gap-2">
                          {p.tags.map((t) => <li key={t} className="chip">{t}</li>)}
                        </ul>
                      </div>
                    </a>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          {/* ================= SKILLS ================= */}
          <section id="skills" className="section">
            <div className="shell">
              <Reveal><SkillField /></Reveal>
              <Reveal delay={0.1}>
                <ul className="mx-auto mt-6 flex max-w-3xl flex-wrap justify-center gap-2">
                  {skills.map((s) => (
                    <li key={s} className="chip cursor-default transition-colors duration-300 hover:!border-transparent hover:!bg-btn hover:!text-btn-fg">{s}</li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </section>

          {/* ================= CONTACT ================= */}
          <section id="contact" className="section !pb-24">
            <div className="shell grid items-center gap-10 md:grid-cols-2 md:gap-12">
              <Reveal className="flex flex-col items-center gap-6 text-center md:items-start md:text-left">
                <h2 className="t-display">Let&apos;s Build.</h2>
                <StatusPill />
                <div className="flex w-full max-w-sm flex-col gap-2">
                  <div className="glass flex items-center justify-between gap-3 !rounded-2xl py-2 pl-4 pr-2">
                    <span className="t-meta truncate font-medium text-fg">{profile.email}</span>
                    <button type="button" onClick={copyEmail} aria-label="Copy email address" className="flex shrink-0 items-center gap-1.5 rounded-xl bg-btn px-3 py-2 text-xs font-semibold text-btn-fg transition-transform hover:scale-105">
                      <Copy className="h-3.5 w-3.5" /> Copy
                    </button>
                  </div>
                  <a href={profile.linkedin} target="_blank" rel="noopener" className="glass flex items-center justify-between gap-3 !rounded-2xl px-4 py-3 transition-transform hover:scale-[1.01]">
                    <span className="t-meta flex items-center gap-2.5 font-medium text-fg"><LinkedInIcon className="h-3.5 w-3.5" /> linkedin.com/in/arnavbhomia</span>
                    <span className="text-subtle" aria-hidden>↗</span>
                  </a>
                </div>
              </Reveal>
              <Reveal delay={0.1}><ContactForm /></Reveal>
            </div>
            <footer className="t-meta absolute inset-x-0 bottom-6 flex justify-center gap-3 text-subtle">
              <span>© 2026 {profile.name}</span>
            </footer>
          </section>
        </main>

        <AnimatePresence>
          {toast && (
            <motion.div
              role="status" aria-live="polite"
              initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10 }}
              className="glass t-meta fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-1/2 z-[70] flex -translate-x-1/2 items-center gap-2 !rounded-full !bg-glass-strong px-4 py-2.5 font-medium text-fg shadow-xl"
            >
              <Check className="h-4 w-4 text-ok" /> {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

// Buttons + status pill. Under the photo on desktop, under the text on smaller screens.
function HeroActions({ className, onMail }: { className: string; onMail: () => void }) {
  return (
    <motion.div
      className={`flex-col items-center gap-6 pt-2 lg:gap-4 lg:pt-0 ${className}`}
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.6 }}
    >
      <div className="flex items-center gap-3">
      <a href={asset(profile.resume)} target="_blank" rel="noopener" className="flex h-12 items-center rounded-full bg-btn px-8 text-sm font-semibold text-btn-fg shadow-lg transition-transform duration-300 hover:scale-105 active:scale-95 lg:h-14">
        Résumé
      </a>
      <a href={profile.linkedin} target="_blank" rel="noopener" aria-label="LinkedIn" className={`${roundBtn} h-12 w-12 lg:h-14 lg:w-14`}>
        <LinkedInIcon className="h-4 w-4 lg:h-5 lg:w-5" />
      </a>
      <a href={profile.github} target="_blank" rel="noopener" aria-label="GitHub" className={`${roundBtn} h-12 w-12 lg:h-14 lg:w-14`}>
        <GitHubIcon className="h-4 w-4 lg:h-5 lg:w-5" />
      </a>
      <button type="button" onClick={onMail} aria-label="Copy email address" className={`${roundBtn} h-12 w-12 lg:h-14 lg:w-14`}>
        <Mail className="h-4 w-4 lg:h-5 lg:w-5" />
      </button>
      </div>
      <StatusPill />
    </motion.div>
  );
}
