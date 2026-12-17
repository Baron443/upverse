import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Mon espace", robots: { index: false, follow: false } };

export default async function MemberHomePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth?mode=login");

  const { data: profile, error: profileError } = await supabase.from("profiles")
    .select("username,display_name,avatar_url,preferred_language").eq("id", user.id).maybeSingle();
  if (profileError) throw new Error("Impossible de charger ton profil.");
  if (!profile?.username) redirect("/auth/complete-profile");

  const [favorites, activeChallenges, categories] = await Promise.all([
    supabase.from("favorites").select("content_id", { count: "exact", head: true }).eq("user_id", user.id),
    supabase.from("user_challenges").select("challenge_id", { count: "exact", head: true }).eq("user_id", user.id).eq("status", "active"),
    supabase.from("categories").select("id,slug,name").order("name")
  ]);

  return (
    <main className="container page-shell">
      <div className="page-intro">
        <div className="eyebrow">TON ESPACE PERSONNEL</div>
        <h1 className="page-title">Bienvenue, {profile.display_name || profile.username}.</h1>
        <p className="muted">Ton espace UPVERSE est prêt. Choisis ton prochain univers à explorer.</p>
      </div>
      <div className="stat-grid">
        <div className="stat-card"><strong>{favorites.count ?? 0}</strong><span>Favoris</span></div>
        <div className="stat-card"><strong>{activeChallenges.count ?? 0}</strong><span>Défis actifs</span></div>
        <div className="stat-card"><strong>{categories.data?.length ?? 0}</strong><span>Univers disponibles</span></div>
      </div>
      <div className="section-heading" style={{ marginTop: 38 }}>
        <div><div className="eyebrow">À TOI DE JOUER</div><h2>Que veux-tu découvrir ?</h2></div>
        <Link className="button button-outline" href="/profile">Mon profil</Link>
      </div>
      <div className="grid-cards">
        {(categories.data ?? []).map((category) => (
          <Link className="card" href={"/topic/" + category.slug} key={category.id}>
            <div className="card-icon">✧</div><h3>{category.name}</h3><p>Explorer cet univers.</p>
          </Link>
        ))}
      </div>
    </main>
  );
}