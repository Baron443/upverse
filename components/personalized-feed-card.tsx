"use client";

import Link from "next/link";
import { useState } from "react";

type Props = { id: string; slug: string; categorySlug: string; categoryName: string; title: string; summary: string; readingMinutes: number };

export default function PersonalizedFeedCard(props: Props) {
  const [hidden, setHidden] = useState(false);
  async function event(eventType: "open" | "dismiss") {
    void fetch("/api/member/content-event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content_id: props.id, category_slug: props.categorySlug, event_type: eventType })
    }).catch(() => {});
  }
  if (hidden) return null;
  return (
    <article className="feed-card glass-surface">
      <div className="feed-card-top"><span className="eyebrow">{props.categoryName}</span><button className="feed-dismiss" onClick={() => { setHidden(true); void event("dismiss"); }}>Masquer</button></div>
      <h3><Link href={"/topic/" + props.categorySlug} onClick={() => void event("open")}>{props.title}</Link></h3>
      <p>{props.summary}</p>
      <div className="feed-card-bottom"><span>{props.readingMinutes} min de lecture</span><Link href={"/topic/" + props.categorySlug} onClick={() => void event("open")}>Découvrir ↗</Link></div>
    </article>
  );
}
