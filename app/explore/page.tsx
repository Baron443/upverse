import Link from "next/link";
import SiteHeader from "@/components/site-header";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Explorer" };

type Category = { id: string; slug: string; name: string; description: string | null };

const featured: Record<string, { name: string; file: string }[]> = {
  mindset: [{ name: "Michael Jordan", file: "MichaelJordan.jpg" }, { name: "Kobe Bryant", file: "Kobe_Bryant1.jpg" }, { name: "David Goggins", file: "DavidGogginsMay08.jpg" }],
  musique: [{ name: "Kalash Criminel", file: "Kalash_Criminel_en_2023.png" }, { name: "Tiakola", file: "TiakolaConcert.jpg" }, { name: "Gazo", file: "Gazo 2023.jpg" }, { name: "Ninho", file: "Ninho.jpn.jpg" }, { name: "Himra", file: "Himra au FEMUA17 5.jpg" }],
  "culture-pop": [{ name: "Drake", file: "Drake.png" }, { name: "Tupac", file: "2Pac_in_1988_color.jpg" }, { name: "XXXTentacion", file: "XXXTentacion.jpg" }],
  manga: [{ name: "Naruto", file: "Naruto_Uzumaki.jpg" }, { name: "Black Clover", file: "Black_Clover.jpg" }],
  decouvertes: [{ name: "Pyramides", file: "Pyramids_of_Giza.jpg" }, { name: "Colisée", file: "Colosseumul.jpg" }],
  science: [{ name: "Albert Einstein", file: "Albert_Einstein_1921.jpg" }],
  sport: [{ name: "Cristiano Ronaldo", file: "Cristiano_Ronaldo_entrenando.jpg" }, { name: "Lionel Messi", file: "Lionel_messi.jpg" }, { name: "Lamine Yamal", file: "Lamine_Yamal_in_2025_(cropped).jpg" }],
  tabou: [{ name: "Éducation sexuelle", file: "Human_reproductive_system_en.svg" }]
};

export default async function ExplorePage() {
  const supabase = await createClient();
  const { data: categories, error } = await supabase.from("categories").select("id,slug,name,description").order("name");
  return <>
    <SiteHeader/>
    <main><section className="explore-intro"><div className="wrap"><div className="eyebrow">TON TERRAIN DE JEU</div><h1>Quel univers vas-tu explorer ?</h1><p className="muted">Chaque thème a sa propre ambiance, ses contenus et ses découvertes. Ici, tu choisis ton prochain monde.</p></div></section>
      <section className="section wrap"><div className="tiles">
        {((categories || []) as Category[]).filter(c => c.slug !== "snipling-mentality").map(c =><Link className={"theme-card theme-"+c.slug} href={"/topic/"+c.slug} key={c.id}>
          <div className="theme-card-art" style={{backgroundImage:"url(/assets/themes/"+encodeURIComponent(c.slug)+".svg)"}}><span className="theme-card-label">{c.name}</span>{featured[c.slug] && <div className="visual-people">{featured[c.slug].map(person=><a key={person.name} href={"https://commons.wikimedia.org/wiki/File:"+encodeURIComponent(person.file)} target="_blank" rel="noopener noreferrer" title={"Portrait / illustration : "+person.name+" — Wikimedia Commons"}><span className="mini-person" style={{backgroundImage:"url(https://commons.wikimedia.org/wiki/Special:FilePath/"+encodeURIComponent(person.file)+")"}}/><span>{person.name}</span></a>)}</div>}</div>
          <div className="theme-card-body"><h3>{c.name}</h3><p>{c.description||"Un univers à découvrir."}</p><small>Explorer ↗</small></div>
        </Link>)}
      </div>{error&&<p className="muted">Les univers ne sont pas disponibles pour le moment.</p>}</section></main>
    <footer><div className="wrap">UlimVerse — Entertain · Learn · Evolve</div></footer>
  </>;
}