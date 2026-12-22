"use client";

import Link from "next/link";
import { useState } from "react";

type Props = { id: string; slug: string; categorySlug: string; categoryName: string; title: string; summary: string; readingMinutes: number };

export default function PersonalizedFeedCard(props: Props) {
  const [hidden, setHidden] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  async function event(eventType: "open" | "dismiss") {
    void fetch("/api/member/content-event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content_id: props.id, category_slug: props.categorySlug, event_type: eventType })
    }).catch(() => {});
  }
  async function saveContent() {
    if (saved || saving) return;
    setSaving(true);
    setSaveError("");
    try {
      const response = await fetch("/api/member/content-event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content_id: props.id, category_slug: props.categorySlug, event_type: "save" })
      });
      if (response.ok) setSaved(true);
      else setSaveError("Impossible d’enregistrer ce contenu pour le moment.");
    } catch {
      setSaveError("Connexion indisponible. Réessaie.");
    } finally {
      setSaving(false);
    }
  }
  if (hidden) return null;
  return (
    <article className="feed-card glass-surface">
      <div className="feed-card-top"><span className="eyebrow">{props.categoryName}</span><div className="feed-card-actions"><button className="feed-save" onClick={() => void saveContent()} disabled={saving || saved}>{saving ? "Enregistrement…" : saved ? "Enregistré ✓" : "Enregistrer"}</button><button className="feed-dismiss" onClick={() => { setHidden(true); void event("dismiss"); }}>Masquer</button></div></div>
      <h3><Link href={"/topic/" + props.categorySlug + "#article-" + props.slug} onClick={() => void event("open")}>{props.title}</Link></h3>
      <p>{props.summary}</p>
      {saveError && <p className="auth-error" role="status">{saveError}</p>}
      <div className="feed-card-bottom"><span>{props.readingMinutes} min de lecture</span><Link href={"/topic/" + props.categorySlug + "#article-" + props.slug} onClick={() => void event("open")}>Découvrir ↗</Link></div>
    </article>
  );
}
