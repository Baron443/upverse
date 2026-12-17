import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-row">
        <span>© 2026 UPVERSE · Entertain · Learn · Evolve</span>
        <nav aria-label="Informations légales">
          <Link href="/privacy">Confidentialité</Link>
          <Link href="/terms">Conditions</Link>
          <Link href="/data-deletion">Suppression des données</Link>
        </nav>
      </div>
      <div className="container footer-credit">made by Jordan Nexus</div>
    </footer>
  );
}