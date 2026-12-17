import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/site-header";
import ArticleReader from "@/components/article-reader";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata({params}:{params:Promise<{slug:string}>}) {
  const {slug}=await params;
  return {title:slug.replaceAll("-"," ")+" — Explorer",description:"Découvre les contenus de cet univers sur DimensionVerse."};
}

export default async function TopicPage({params}:{params:Promise<{slug:string}>}) {
  const {slug}=await params;
  const supabase=await createClient();
  const {data:category}=await supabase.from("categories").select("id,slug,name,description").eq("slug",slug).maybeSingle();
  if(!category)notFound();
  const {data:rows}=await supabase.from("contents").select("id,slug,reading_minutes,cover_image,content_translations!inner(title,summary,body,language_code,status)")
    .eq("category_id",category.id).eq("content_type","article").eq("status","published")
    .eq("content_translations.status","published").eq("content_translations.language_code","fr").order("published_at",{ascending:false});
  return <>
    <SiteHeader/>
    <main><section className={"theme-banner theme-"+category.slug} style={{backgroundImage:'linear-gradient(90deg,rgba(8,8,18,.88),rgba(8,8,18,.22)),url("/assets/themes/'+category.slug+'.svg")'}}>
      <div className="wrap"><div className="eyebrow">UNIVERS DimensionVerse</div><h1>{category.name}</h1><p>{category.description||"Explore les contenus de cet univers."}</p></div>
    </section><section className="section wrap"><div className="eyebrow">À DÉCOUVRIR</div><h2>Les contenus de cet univers</h2><div className="articles">
      {(rows||[]).map((row:any)=>{const t=Array.isArray(row.content_translations)?row.content_translations[0]:row.content_translations;return <article className="article" key={row.id}><div className="article-art" style={{backgroundImage:"url(/assets/themes/"+category.slug+".svg)"}}/><div className="article-body"><div className="meta">{category.name} · {row.reading_minutes||1} min de lecture</div><h3>{t?.title||"Sans titre"}</h3><p>{t?.summary||""}</p><details><summary className="read">Lire et écouter l’article ↗</summary><ArticleReader title={t?.title||"Article DimensionVerse"} body={(Array.isArray(t?.body)?t.body:[]).map((block:any)=>block.text||"")} />{(Array.isArray(t?.body)?t.body:[]).map((block:any,i:number)=><p key={i}>{block.text||""}</p>)}</details></div></article>;})}
    </div>{(!rows||rows.length===0)&&<div className="empty">Les contenus de cet univers arrivent bientôt.</div>}<p><Link className="read" href="/explore">← Retour aux univers</Link></p></section></main>
    <footer><div className="wrap">DimensionVerse — Entertain · Learn · Evolve</div></footer>
  </>;
}