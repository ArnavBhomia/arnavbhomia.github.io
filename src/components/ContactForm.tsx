"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Check, Loader2 } from "lucide-react";
import { useState } from "react";
import { profile } from "@/lib/content";
import { IS_PREVIEW } from "@/lib/asset";

const WEB3FORMS_KEY = "e7b72c06-0d67-4a72-9467-fd22cde1f2c2"; // public by design (Web3Forms)
const INTENTS = ["Hire Me", "Pitch a Project"] as const;
type Status = { kind: "idle" | "sending" | "sent" } | { kind: "error"; msg: string };

const field =
  "w-full rounded-xl border border-line bg-tile px-4 py-3 text-base font-light text-fg outline-none transition-colors placeholder:text-subtle focus:border-accent md:text-sm";

export default function ContactForm() {
  const [intent, setIntent] = useState<(typeof INTENTS)[number]>("Hire Me");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus({ kind: "error", msg: "Add a valid email so I can reply." });
      return;
    }
    setStatus({ kind: "sending" });
    if (IS_PREVIEW) {
      setTimeout(() => setStatus({ kind: "error", msg: "Preview only: sending works on the live site." }), 700);
      return;
    }
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: intent === "Hire Me" ? `Portfolio: ${name || "Someone"} wants to hire you` : `Portfolio: project pitch from ${name || "someone"}`,
          from_name: "Portfolio contact form",
          name, email, message: msg, intent,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) throw new Error();
      setStatus({ kind: "sent" });
      setName(""); setEmail(""); setMsg("");
    } catch {
      setStatus({ kind: "error", msg: `Couldn't send. Email me at ${profile.email}.` });
    }
  };

  return (
    <form onSubmit={submit} noValidate className="glass w-full space-y-4 p-6 md:p-8">
      <div className="flex rounded-xl border border-line bg-tile p-1" role="group" aria-label="Reason for reaching out">
        {INTENTS.map((i) => (
          <button
            key={i} type="button" aria-pressed={intent === i} onClick={() => setIntent(i)}
            className={`relative flex-1 rounded-lg py-2.5 text-sm font-medium transition-colors ${intent === i ? "text-fg" : "text-subtle hover:text-fg"}`}
          >
            {intent === i && <motion.span layoutId="intent" className="absolute inset-0 rounded-lg bg-glass-strong shadow-sm ring-1 ring-line" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
            <span className="relative">{i}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1.5">
          <span className="t-eyebrow text-subtle">Name</span>
          <input id="c-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Your name" className={field} />
        </label>
        <label className="block space-y-1.5">
          <span className="t-eyebrow text-subtle">Email</span>
          <input
            id="c-email" type="email" value={email} autoComplete="email" placeholder="you@company.com"
            onChange={(e) => { setEmail(e.target.value); if (status.kind === "error") setStatus({ kind: "idle" }); }}
            aria-invalid={status.kind === "error" && !email ? true : undefined}
            className={field}
          />
        </label>
      </div>
      <label className="block space-y-1.5">
        <span className="t-eyebrow text-subtle">{intent === "Hire Me" ? "Role" : "Project"}</span>
        <textarea
          id="c-msg" value={msg} onChange={(e) => setMsg(e.target.value)} rows={3}
          placeholder={intent === "Hire Me" ? "Role, team, or a link to the job post" : "What are you building?"}
          className={`${field} resize-none`}
        />
      </label>

      <button
        type="submit" disabled={status.kind === "sending"}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-btn py-3.5 text-sm font-semibold text-btn-fg shadow-md transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-70"
      >
        <AnimatePresence mode="wait" initial={false}>
          {status.kind === "sending" ? (
            <motion.span key="s" className="flex items-center gap-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><Loader2 className="h-4 w-4 animate-spin" /> Sending</motion.span>
          ) : status.kind === "sent" ? (
            <motion.span key="d" className="flex items-center gap-2" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}><Check className="h-4 w-4" /> Sent. I&apos;ll reply soon.</motion.span>
          ) : (
            <motion.span key="i" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>Send message</motion.span>
          )}
        </AnimatePresence>
      </button>
      <p role="status" aria-live="polite" className="t-meta flex min-h-5 items-center gap-1.5 text-rose-500">
        {status.kind === "error" && (<><AlertCircle className="h-3.5 w-3.5 shrink-0" /> {status.msg}</>)}
      </p>
    </form>
  );
}
