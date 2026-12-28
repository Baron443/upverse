import type { Metadata } from "next";
import "./globals.css";
import "../assets/liquid-glass.css";
import "../assets/feature-completion.css";
import LegalFooter from "@/components/legal-footer";
import ActivityTracker from "@/components/activity-tracker";
import GlassPreferenceLoader from "@/components/glass-preference-loader";

export const metadata: Metadata = {
  ...(process.env.NEXT_PUBLIC_SITE_URL ? { metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL) } : {}),
  title: {
    default: "UlimVerse — Entertain · Learn · Evolve",
    template: "%s — UlimVerse"
  },
  description: "Découvre des idées, des histoires, des cultures et des connaissances. Divertis-toi, apprends et développe ton potentiel, sans pression.",
  applicationName: "UlimVerse",
  verification: { google: "VjD9PUWT6oHMQ9V5IpZ-4V8XmDYvDL7pYSnqs_0Oa28" },
  openGraph: {
    type: "website",
    siteName: "UlimVerse",
    title: "UlimVerse — Entertain · Learn · Evolve",
    description: "Un univers de découverte, de divertissement et d'apprentissage."
  },
  robots: { index: true, follow: true }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body><ActivityTracker /><GlassPreferenceLoader />{children}<LegalFooter /></body>
    </html>
  );
}