import type { Metadata, Viewport } from "next";
import Analytics from "@/components/Analytics";
import { SITE_URL, profile } from "@/lib/content";
import "./globals.css";

const description =
  "Arnav Bhomia, product manager. Rebuilt a B2B expense platform for 4,000+ facilities at Delhivery: ₹3.6 Cr projected savings, 24 steps cut to 3 clicks. Open to APM / PM roles.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Google Search Console ownership proof. Keep it, or verification is lost.
  verification: { google: "pIwBvjRn_b7JQPq2hMLlcTgARRJgwBKWMI879qzaI3s" },
  title: "Arnav Bhomia · Associate Product Manager",
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    url: SITE_URL,
    title: "Arnav Bhomia · Associate Product Manager",
    description,
    siteName: "Arnav Bhomia",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Arnav Bhomia, Associate Product Manager" }],
  },
  twitter: { card: "summary_large_image", title: "Arnav Bhomia · Associate Product Manager", description, images: ["/og.png"] },
  icons: {
    icon: [
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#f4f6f6",
};

// Runs before paint: no flash of the wrong theme.
// Light by default; dark only if this visitor chose it before.
const themeScript = `(function(){try{document.documentElement.classList.toggle('dark',localStorage.getItem('theme')==='dark')}catch(e){}})()`;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.role,
  url: SITE_URL,
  email: `mailto:${profile.email}`,
  image: `${SITE_URL}/og.png`,
  sameAs: [profile.linkedin, profile.github],
  alumniOf: { "@type": "CollegeOrUniversity", name: "Manipal Institute of Technology" },
  address: { "@type": "PostalAddress", addressLocality: "New Delhi", addressCountry: "IN" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="preload" href="/fonts/inter-var.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/inter-display-700-outline.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
