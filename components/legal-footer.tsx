import Link from "next/link";

export default function LegalFooter() {
  return (
    <footer className="legal-footer">
      <nav aria-label="Informations légales">
        <Link href="/privacy">Confidentialité</Link>
        <Link href="/terms">Conditions d'utilisation</Link>
        <Link href="/data-deletion">Suppression des données</Link>
      </nav>
      <span>© 2026 DimensionVerse</span>
    </footer>
  );
}