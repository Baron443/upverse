import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";

export default async function SiteHeader() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  let username: string | null = null;

  if (user) {
    const { data } = await supabase.from("profiles").select("username").eq("id", user.id).maybeSingle();
    username = data?.username ?? null;
  }

  return (
    <header className="site-header">
      <div className="container nav-row">
        <Link className="brand" href="/" aria-label="UPVERSE, accueil">
          <Image src="/brand/upverse-logo.svg" alt="UPVERSE — Entertain, Learn, Evolve" width={190} height={56} priority />
        </Link>
        <nav className="main-nav" aria-label="Navigation principale">
          <Link href="/explore">Explorer</Link>
          <Link href="/vision">Notre vision</Link>
        </nav>
        <div className="nav-actions">
          {user ? <Link className="button button-small" href={username ? "/app" : "/auth/complete-profile"}>{username ? "@"+username : "Finaliser le profil"}</Link> : <Link className="button button-small" href="/auth?mode=signup">Rejoindre UPVERSE</Link>}
        </div>
      </div>
    </header>
  );
}