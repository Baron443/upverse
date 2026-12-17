import type { Metadata } from "next";
import Link from "next/link";
import VoiceReader from "@/components/voice-reader";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: category } = await supabase.from("categories").select("name,description").eq("slug", slug).maybeSingle();
  return { title: category?.name ?? "Univers", description: category?.description ?? "Univers UPVERSE." };
}

export default async function TopicPage({ params }: Props) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: category, error: categoryError } = await supabase.from("categories")
    .select("id,name,description").eq("slug", slug).maybeSingle();
  if (categoryError || !category) notFound();

  const { data: contents, error } = await supabase.from("contents")
    .select("id,slug,cover_image,reading_minutes,published_at,content_translations!inner(title,summary,language_code,status)")
    .eq("category_id", category.id)
    .eq("status", "published")
    .eq("content_translations.status", "published")
    .eq("content_translations.language_code", "fr")
    .order("published_at", { ascending: false })
    .limit(30);

  return (
    <main className="container page-shell">
      <div className="page-intro"><div className="eyebrow">UNIVERS UPVERSE</div><h1 className="page-title">{category.name}</h1><p className="muted">{category.description}</p></div>
      {error ? <p className="auth-error">Impossible de charger les contenus de cet univers.</p> : null}
      <div className="list">
        {(contents ?? []).map((item) => {
          const translation = Array.isArray(item.content_translations) ? item.content_translations[0] : item.content_translations;
          if (!translation) return null;
          return <article className="content-row" key={item.id}>
            <h3>{translation.title}</h3>
            <p>{translation.summary || "Un contenu à découvrir dans UPVERSE."}</p>
            <p className="auth-note">{item.reading_minutes ? item.reading_minutes + " min de lecture" : "Découverte"} · Lecture complète après connexion</p>
            <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", marginTop: 12 }}><VoiceReader text={translation.title + ". " + (translation.summary || "")} /><Link className="read" href="/auth?mode=signup">Créer un compte pour continuer ↗</Link></div>
          </article>;
        })}
      </div>
      {!contents?.length && !error ? <p className="muted">Aucun contenu publié dans cet univers pour le moment.</p> : null}
      <p><Link className="button button-outline" href="/explore">← Tous les univers</Link></p>
    </main>
  );
}