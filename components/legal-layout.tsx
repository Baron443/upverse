import Link from "next/link";

export default function LegalLayout({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="wrap legal-page">
      <Link className="brand" href="/">UP<span>VERSE</span></Link>
      <p className="eyebrow legal-meta">DOCUMENT OFFICIEL · VERSION DU 17 DÉCEMBRE 2026</p>
      <h1>{title}</h1>
      {children}
      <p className="legal-contact">Contact : <a href="mailto:jordanbrent443@gmail.com">jordanbrent443@gmail.com</a></p>
      <Link className="read" href="/">← Retour à UPVERSE</Link>
    </main>
  );
}