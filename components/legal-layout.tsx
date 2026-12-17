import type { ReactNode } from "react";
import Link from "next/link";

export default function LegalLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="container page-shell legal-page">
      <div className="eyebrow">UPVERSE · INFORMATIONS OFFICIELLES</div>
      <p className="legal-meta">Version initiale · 17 décembre 2026</p>
      <h1>{title}</h1>
      {children}
      <p className="legal-meta">Contact : <a href="mailto:jordanbrent443@gmail.com">jordanbrent443@gmail.com</a></p>
      <p><Link href="/">← Retour à UPVERSE</Link></p>
    </main>
  );
}