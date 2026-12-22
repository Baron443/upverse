import Link from "next/link";
import type { ReactNode } from "react";

export default function LegalLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="wrap legal-page">
      <Link className="brand" href="/">Uli<span>mVerse</span></Link>
      <p className="eyebrow legal-meta">DOCUMENT OFFICIEL · VERSION DU 17 DÉCEMBRE 2026</p>
      <h1>{title}</h1>
      {children}
      <p className="legal-contact">Contact : <a href="mailto:jordanbrent443@gmail.com">jordanbrent443@gmail.com</a></p>
      <Link className="read" href="/">← Retour à UlimVerse</Link>
    </main>
  );
}