import Link from "next/link";
import { redirect } from "next/navigation";
import SiteHeader from "@/components/site-header";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Explorer" };

export default async function ExplorePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth?mode=login");
  const { data: categories, error } = await supabase.from("categories").select("id,slug,name,description").order("name");
  return <>
    <SiteHeader/>
    <main><section className="explore-intro"><div className="wrap"><div className="eyebrow">TON TERRAIN DE JEU</div><h1>Quel univers vas-tu explorer ?</h1><p className="muted">Chaque thème a sa propre ambiance, ses contenus et ses découvertes. Ici, tu choisis ton prochain monde.</p></div></section>
      <section className="section wrap"><div className="tiles">
        {(categories||[]).filter((c:any)=>c.slug!=="snipling-mentality").map((c:any)=><Link className={"theme-card theme-"+c.slug} href={"/topic/"+c.slug} key={c.id}>
          <div className="theme-card-art" style={{backgroundImage:"url(/assets/themes/"+encodeURIComponent(c.slug)+".svg)"}}><span className="theme-card-label">{c.name}</span></div>
          <div className="theme-card-body"><h3>{c.name}</h3><p>{c.description||"Un univers à découvrir."}</p><small>Explorer ↗</small></div>
        </Link>)}
      </div>{error&&<p className="muted">Les univers ne sont pas disponibles pour le moment.</p>}</section></main>
    <footer><div className="wrap">UPVERSE — Entertain · Learn · Evolve</div></footer>
  </>;
}