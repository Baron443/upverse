import Link from "next/link";
import { redirect } from "next/navigation";
import SiteHeader from "@/components/site-header";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Accueil" };

export default async function MemberHomePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth?mode=login");
  const { data: profile } = await supabase.from("profiles").select("username,display_name").eq("id",user.id).maybeSingle();
  if (!profile?.username) redirect("/auth/complete-profile");

  const { count: contentCount } = await supabase.from("contents").select("id",{count:"exact",head:true}).eq("status","published");
  const { count: categoryCount } = await supabase.from("categories").select("id",{count:"exact",head:true});
  const { data: latest } = await supabase.from("contents")
    .select("id,slug,reading_minutes,categories(name,slug),content_translations!inner(title,summary,language_code,status)")
    .eq("content_type","article").eq("status","published")
    .eq("content_translations.status","published").eq("content_translations.language_code","fr")
    .order("published_at",{ascending:false}).limit(3);

  return <>
    <SiteHeader/>
    <main>
      <section className="home-hero"><div className="wrap home-grid">
        <div><div className="eyebrow">ENTERTAIN · LEARN · EVOLVE</div>
          <h1>Bienvenue dans<br/>ton <span>DimensionVerse.</span></h1>
          <p>Un hub de divertissement et de découverte où les passions deviennent des portes d'entrée vers la connaissance. Explore la culture, les idées et les innovations. Apprends sans pression. Évolue à ton rythme.</p>
          <div className="home-actions"><Link className="home-primary" href="/explore">Explorer les univers ↗</Link><Link className="home-secondary" href="/vision">Notre vision</Link></div>
          <div className="home-stat-grid"><div className="home-stat"><strong>{categoryCount ?? 0} univers</strong><span>Des mondes à parcourir</span></div><div className="home-stat"><strong>{contentCount ?? 0} contenus</strong><span>Des idées à découvrir</span></div></div>
        </div>
        <div className="home-art" aria-hidden="true"><div className="home-orb"/><div className="orbit-tag orbit-one">CURIOSITÉ<br/><b>Explore le monde.</b></div><div className="orbit-tag orbit-two">CRÉATIVITÉ<br/><b>Ose imaginer.</b></div><div className="orbit-tag orbit-three">PROGRESSION<br/><b>Continue d'évoluer.</b></div></div>
      </div></section>
      <section className="wrap home-section"><div className="eyebrow">À LA UNE</div><h2>Quelques pistes pour commencer.</h2><div className="latest-grid">
        {(latest||[]).map((item:any)=>{const t=Array.isArray(item.content_translations)?item.content_translations[0]:item.content_translations;const c=Array.isArray(item.categories)?item.categories[0]:item.categories;return <Link className="latest-item" key={item.id} href={"/topic/"+(c?.slug||"decouvertes")}><span className="eyebrow">{c?.name||"Découvertes"}</span><strong>{t?.title||"Découverte"}</strong><small>{t?.summary||""}</small></Link>;})}
      </div><p><Link className="read" href="/explore">Tous les univers dans Explorer ↗</Link></p></section>
    </main>
    <footer><div className="wrap">DimensionVerse — Entertain · Learn · Evolve</div></footer>
  </>;
}