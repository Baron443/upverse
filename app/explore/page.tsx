import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Explorer les univers", description: "Découvre les univers éditoriaux d'UPVERSE." };

const icons: Record<string, string> = {
  manga: "漫", "culture-pop": "✦", musique: "♫", sport: "◉", technologie: "⌘",
  informatique: "</>", tabou: "◌", decouvertes: "✧", mindset: "↗",
  science: "⚛", lifestyle: "◇", "snipling-mentality": "◎"
};

export default async function ExplorePage() {
  const supabase = await createClient();
  const { data: categories, error } = await supabase.from("categories").select("id,slug,name,description").order("name");
  return (
    <main className="container page-shell">
      <div className="page-intro">
        <div className="eyebrow">EXPLORE · DISCOVER · LEARN</div>
        <h1 className="page-title">Explore les univers.</h1>
        <p className="muted">Choisis un sujet qui t'intéresse. Chaque univers est une porte vers de nouvelles découvertes.</p>
      </div>
      {error ? <p className="auth-error">Les univers sont momentanément indisponibles. Réessaie plus tard.</p> : null}
      <div className="grid-cards">
        {(categories ?? []).map((category) => (
          <Link className="card" href={"/topic/" + category.slug} key={category.id}>
            <div className="card-icon" aria-hidden="true">{icons[category.slug] ?? "✧"}</div>
            <h3>{category.name}</h3>
            <p>{category.description || "Découvre les contenus de cet univers."}</p>
          </Link>
        ))}
      </div>
      <p className="auth-note">Les contenus complets et les fonctionnalités personnelles nécessitent un compte UPVERSE.</p>
    </main>
  );
}