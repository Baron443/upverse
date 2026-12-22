import SiteHeader from "@/components/site-header";
import { createClient } from "@/lib/supabase/server";

type LawBlock = { text?: string };
type LawTranslation = { title: string | null; summary: string | null; body: LawBlock[] | null };
type LawRow = { slug: string; created_at: string; content_translations: LawTranslation | LawTranslation[] | null };

export const metadata = { title: "Notre vision — Snipling Mentality" };

export default async function VisionPage() {
  const supabase=await createClient();
  const {data:laws}=await supabase.from("contents").select("slug,created_at,content_translations!inner(title,summary,body,language_code,status)")
    .eq("content_type","snipling_law").eq("status","published").eq("content_translations.status","published")
    .eq("content_translations.language_code","fr").order("created_at");
  return <>
    <SiteHeader/>
    <main><section className="hero"><div className="wrap"><div className="eyebrow">NOTRE PHILOSOPHIE</div><h1>La Snipling<br/><span style={{color:"#ffad70"}}>Mentality.</span></h1><p>La rencontre de deux principes : la précision dans la concentration et la puissance dans l'action. Une méthode pour agir avec intention, développer plusieurs compétences et préserver l'équilibre.</p><p><strong>PRECISION IN FOCUS, POWER IN ACTION.<br/>STAY SHARP, GET IT DONE.</strong></p></div></section>
      <section className="section wrap"><div className="eyebrow">SNIPER × GATLING</div><h2>Les sept lois</h2><p className="muted">Un cadre de progression, pas une formule rigide.</p><div className="law-grid">
        {((laws || []) as LawRow[]).map((row,i)=>{const t=Array.isArray(row.content_translations)?row.content_translations[0]:row.content_translations;return <article className="law-card" key={row.slug}><small>LOI {String(i+1).padStart(2,"0")}</small><h3>{t?.title}</h3><p>{t?.summary}</p>{(Array.isArray(t?.body)?t.body:[]).map((b,j)=><p key={j}>{b.text||""}</p>)}</article>;})}
      </div></section></main><footer><div className="wrap">OmniVerse — Entertain · Learn · Evolve</div></footer>
  </>;
}