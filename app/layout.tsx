import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://baron443.github.io/upverse/"),
  title: { default: "UPVERSE — Entertain · Learn · Evolve", template: "%s | UPVERSE" },
  description: "Un univers de divertissement, de culture et d'apprentissage. Explore, apprends et évolue à ton rythme.",
  applicationName: "UPVERSE",
  icons: { icon: "/favicon.svg" },
  openGraph: {
    type: "website",
    siteName: "UPVERSE",
    title: "UPVERSE — Entertain · Learn · Evolve",
    description: "Un univers de divertissement, de culture et d'apprentissage."
  },
  robots: { index: true, follow: true }
};

export const viewport: Viewport = {
  themeColor: "#090910",
  colorScheme: "dark"
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="fr">
      <body>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}