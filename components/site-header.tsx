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
        <Link className="brand" href={user ? "/app" : "/"}>Uli<span>mVerse</span></Link>
        <nav className="site-nav-links" aria-label="Navigation principale">
          <Link className="nav-icon-link" href="/app" aria-label="Accueil"><span aria-hidden="true">⌂</span><span>Accueil</span></Link>
          <Link className="nav-icon-link" href="/explore" aria-label="Explorer"><span aria-hidden="true">▱</span><span>Explorer</span></Link>
          <Link className="nav-icon-link" href="/vision" aria-label="Notre vision"><span aria-hidden="true">𓂀</span><span>Notre vision</span></Link>{user && <Link className="nav-icon-link" href="/dashboard" aria-label="Mon évolution"><span aria-hidden="true">▥</span><span>Mon évolution</span></Link>}
        </nav>
        {user && profile?.username ? (
          <Link className="profile-link" href="/profile" aria-label="Ouvrir mon profil">
            <span className={"profile-mini" + (profile.avatar_url ? " has-image" : "")} style={profile.avatar_url ? { backgroundImage: `url("${profile.avatar_url}")` } : undefined}>
              {profile.avatar_url ? "" : profile.username.slice(0,1).toUpperCase()}
            </span>
            <span>@{profile.username}</span>
          </Link>
        ) : (
          <Link className="home-primary" href="/auth?mode=signup">Rejoindre UlimVerse</Link>
        )}
      </div>
    </header>
  );
}