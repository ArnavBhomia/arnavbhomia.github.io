import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found · Arnav Bhomia" };

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 px-6 text-center">
      <p className="t-display t-outline">404</p>
      <p className="t-lead text-muted">This page didn&apos;t make the roadmap.</p>
      <Link href="/" className="rounded-full bg-btn px-8 py-3.5 text-sm font-semibold text-btn-fg shadow-lg transition-transform hover:scale-105">
        Back home
      </Link>
    </main>
  );
}
