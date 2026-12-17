import type { Metadata } from "next";
import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import VoiceReader from "@/components/voice-reader";

type Props = { params: Promise<{ slug: string }> };
type BodyBlock = { type?: string; text?: string };

export const metadata: Metadata = { title: "Lecture", robots: { index: false, follow: false } };

export default async function ReadPage({ params }: Props) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth?mode=login&next=" + encodeURIComponent("/read/" + slug));

  const { data: content, error } = await supabase.from("contents")
    .select("id,slug,reading_minutes,categories(name,slug),content_translations!inner(title,summary,body,language_code,status)")
    .eq("slug", slug)
    .eq("status", "published")
    .eq("content_translations.status", "published")
    .eq("content_translations.language_code", "fr")
    .maybeSingle();

  if (error || !content) notFound();

  const translation = Array.isArray(content.content_translations)
    ? content.content_translations[0]
    : content.content_translations;
  if (!translation) notFound();

  const category = Array.isArray(content.categories) ? content.categories[0] : content.categories;
  const blocks = (Array.isArray(translation.body) ? translation.body : []) as BodyBlock[];
  const speechText = [translation.title, translation.summary, ...blocks.map((block) => block.text ?? "")].filter(Boolean).join(". ");

  return (
    <main className="container page-shell">
      <article className="legal-page">
        <div className="eyebrow">{category?.name ?? "UPVERSE"} · LECTURE</div>
        <h1 className="page-title">{translation.title}</h1>
        {translation.summary ? <p className="muted">{translation.summary}</p> : null}
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", margin: "20px 0 30px" }}>
          <span className="auth-note">{content.reading_minutes ? content.reading_minutes + " min de lecture" : "Article"}</span>
          <VoiceReader text={speechText} />
        </div>
        <div className="article-body">
          {blocks.map((block, index) => {
            const text = block.text ?? "";
            if (!text) return null;
            return block.type === "heading"
              ? <h2 key={index}>{text}</h2>
              : <p key={index}>{text}</p>;
          })}
        </div>
        <p><Link className="button button-outline" href={category?.slug ? "/topic/" + category.slug : "/explore"}>← Retour à l'univers</Link></p>
      </article>
    </main>
  );
}