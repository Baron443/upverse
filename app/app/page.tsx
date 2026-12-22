import Link from "next/link";
import { redirect } from "next/navigation";
import SiteHeader from "@/components/site-header";
import PersonalizedFeedCard from "@/components/personalized-feed-card";
import { createClient } from "@/lib/supabase/server";

type FeedCategory = { name: string; slug: string } | { name: string; slug: string }[] | null;
type FeedTranslation = { title: string | null; summary: string | null } | { title: string | null; summary: string | null }[] | null;
type FeedItem = { id: string; slug: string; reading_minutes: number | null; published_at: string | null; categories: FeedCategory; content_translations: FeedTranslation };
type FavoriteCategory = { slug: string } | { slug: string }[] | null;
type FavoriteContent = { categories: FavoriteCategory } | { categories: FavoriteCategory }[] | null;
type FavoriteRow = { contents: FavoriteContent };

export const metadata = { title: "Mon fil" };

export default async function MemberHomePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth?mode=login");
  const { data: profile } = await supabase.from("profiles").select("username,display_name").eq("id", user.id).maybeSingle();
  if (!profile?.username) redirect("/auth/complete-profile");

  const sinceDate = new Date();
  sinceDate.setUTCDate(sinceDate.getUTCDate() - 60);
  const since = sinceDate.toISOString();
  const [preferenceResult, activityResult, dismissedResult, eventResult, favoritesResult, contentCountResult, categoryCountResult, feedResult] = await Promise.all([
    supabase.from("member_preferences").select("interest_slugs").eq("user_id", user.id).maybeSingle(),
    supabase.from("member_activity_sessions").select("category_slug,seconds_spent").eq("user_id", user.id).gte("started_at", since),
    supabase.from("member_content_events").select("content_id").eq("user_id", user.id).eq("event_type", "dismiss"),
    supabase.from("member_content_events").select("category_slug,event_type").eq("user_id", user.id).gte("created_at", since),
    supabase.from("favorites").select("contents(categories(slug))").eq("user_id", user.id),
    supabase.from("contents").select("id", { count: "exact", head: true }).eq("status", "published"),
    supabase.from("categories").select("id", { count: "exact", head: true }),
    supabase.from("contents")
      .select("id,slug,reading_minutes,published_at,categories(name,slug),content_translations!inner(title,summary,language_code,status)")
      .eq("content_type", "article").eq("status", "published")
      .eq("content_translations.status", "published").eq("content_translations.language_code", "fr")
      .order("published_at", { ascending: false }).limit(24)
  ]);

  const interests = preferenceResult.data?.interest_slugs ?? [];
  const dismissed = new Set((dismissedResult.data || []).map(item => item.content_id));
  const activityByCategory = new Map<string, number>();
  const eventWeights = new Map<string, number>();
  for (const event of eventResult.data || []) {
    if (!event.category_slug) continue;
    const weight = event.event_type === "open" ? 35 : event.event_type === "save" ? 90 : event.event_type === "share" ? 70 : event.event_type === "complete" ? 80 : 0;
    eventWeights.set(event.category_slug, (eventWeights.get(event.category_slug) || 0) + weight);
  }
  const favoriteCategories = new Set(((favoritesResult.data || []) as unknown as FavoriteRow[]).map(favorite => {
    const content = Array.isArray(favorite.contents) ? favorite.contents[0] : favorite.contents;
    const category = Array.isArray(content?.categories) ? content.categories[0] : content?.categories;
    return category?.slug;
  }).filter((slug): slug is string => typeof slug === "string"));
  for (const item of activityResult.data || []) {
    if (item.category_slug) activityByCategory.set(item.category_slug, (activityByCategory.get(item.category_slug) || 0) + item.seconds_spent);
  }

  const feed = ((feedResult.data || []) as unknown as FeedItem[])
    .filter(item => !dismissed.has(item.id))
    .map(item => {
      const translation = Array.isArray(item.content_translations) ? item.content_translations[0] : item.content_translations;
      const category = Array.isArray(item.categories) ? item.categories[0] : item.categories;
      const slug = category?.slug || "decouvertes";
      const preferenceBoost = interests.includes(slug) ? 1000 : 0;
      const activityBoost = Math.min(300, Math.round((activityByCategory.get(slug) || 0) / 60));
      const interactionBoost = Math.min(350, eventWeights.get(slug) || 0);
      const favoriteBoost = favoriteCategories.has(slug) ? 220 : 0;
      const freshness = item.published_at ? new Date(item.published_at).getTime() / 1e12 : 0;
      return { id: item.id, slug: item.slug, categorySlug: slug, categoryName: category?.name || "Découvertes", title: translation?.title || "Découverte", summary: translation?.summary || "", readingMinutes: item.reading_minutes || 1, score: preferenceBoost + activityBoost + interactionBoost + favoriteBoost + freshness };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 12);

  return <>
    <SiteHeader />
    <main className="wrap member-feed-page">
      <section className="member-welcome">
        <div><div className="eyebrow">TON ESPACE, TON RYTHME</div><h1>Bonjour{profile.display_name ? ", " + profile.display_name : ""}.</h1><p>Un fil qui évolue avec tes centres d’intérêt, tes découvertes et tes choix.</p></div>
        <Link className="home-primary" href="/dashboard">Voir mon évolution ↗</Link>
      </section>
      <section className="feed-layout">
        <div className="feed-main"><div className="dashboard-panel-heading"><div><div className="eyebrow">POUR TOI</div><h2>Ton fil d’actualité</h2><p>Les univers choisis et tes habitudes influencent les contenus proposés.</p></div></div>
          <div className="personal-feed">
            {feed.map(item => <PersonalizedFeedCard key={item.id} {...item} />)}
          </div>
          {feed.length === 0 && <div className="dashboard-empty">Aucun contenu à afficher pour le moment. Choisis tes centres d’intérêt dans ton tableau de bord.</div>}
        </div>
        <aside className="feed-sidebar">
          <div className="feed-side-card glass-surface"><div className="eyebrow">TON PROFIL</div><h3>@{profile.username}</h3><p>Ton fil est construit progressivement à partir de tes préférences et de tes interactions.</p><Link href="/dashboard">Personnaliser mon fil ↗</Link></div>
          <div className="feed-side-card glass-surface"><div className="eyebrow">DIMENSIONVERSE</div><strong>{categoryCountResult.count ?? 0} univers</strong><span>{contentCountResult.count ?? 0} contenus publiés</span><Link href="/explore">Explorer tous les univers ↗</Link></div>
        </aside>
      </section>
    </main>
    <footer><div className="wrap">OmniVerse — Entertain · Learn · Evolve</div></footer>
  </>;
}
