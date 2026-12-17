import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function SiteHeader() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  let profile: { username: string | null; avatar_url: string | null } | null = null;

  if (user) {
    const { data } = await supabase.from("profiles").select("username,avatar_url").eq("id", user.id).maybeSingle();
    profile = data;
  }

  return (
    <header className="site-header">
      <div className="wrap site-nav">
        <Link className="brand" href={user ? "/app" : "/"}>Dimension<span>Verse</span></Link>
        <nav className="site-nav-links" aria-label="Navigation principale">
          <Link href="/app">Accueil</Link>
          <Link href="/explore">Explorer</Link>
          <Link href="/vision">Notre vision</Link>{user && <Link href="/dashboard">Mon évolution</Link>}
        </nav>
        {user && profile?.username ? (
          <Link className="profile-link" href="/profile" aria-label="Ouvrir mon profil">
            <span className={"profile-mini" + (profile.avatar_url ? " has-image" : "")} style={profile.avatar_url ? { backgroundImage: `url("${profile.avatar_url}")` } : undefined}>
              {profile.avatar_url ? "" : profile.username.slice(0,1).toUpperCase()}
            </span>
            <span>@{profile.username}</span>
          </Link>
        ) : (
          <Link className="home-primary" href="/auth?mode=signup">Rejoindre DimensionVerse</Link>
        )}
      </div>
    </header>
  );
}