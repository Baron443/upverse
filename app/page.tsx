import Link from "next/link";
import SiteHeader from "@/components/site-header";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="home-hero">
          <div className="wrap home-grid">
            <div>
              <div className="eyebrow">ENTERTAIN · LEARN · EVOLVE</div>
              <h1>Un univers.<br /><span>Mille façons</span><br />d'évoluer.</h1>
              <p>Découvre des idées, des histoires, des cultures et des connaissances. Divertis-toi, apprends et développe ton potentiel, sans pression.</p>
              <div className="home-actions">
                <Link className="home-primary" href="/auth?mode=signup">Créer mon compte ↗</Link>
                <Link className="home-secondary" href="/auth?mode=login">Se connecter</Link>
              </div>
              <div className="note">PRECISION IN FOCUS, POWER IN ACTION.</div>
            </div>
            <div className="home-art" aria-hidden="true">
              <div className="home-orb" />
              <div className="orbit-tag orbit-one">CURIOSITÉ<br /><b>Explore le monde.</b></div>
              <div className="orbit-tag orbit-two">CRÉATIVITÉ<br /><b>Ose imaginer.</b></div>
              <div className="orbit-tag orbit-three">PROGRESSION<br /><b>Continue d'évoluer.</b></div>
            </div>
          </div>
        </section>
        <section className="wrap home-section">
          <div className="eyebrow">POURQUOI DimensionVerse ?</div>
          <h2>Plus qu'un site. Un terrain d'exploration.</h2>
          <p className="muted">DimensionVerse rassemble ce qui nous divertit, ce qui nous intrigue et ce qui nous fait grandir.</p>
          <div className="home-intro-grid">
            <article className="home-info"><div className="info-icon">✦</div><h3>Divertissement intelligent</h3><p>Des univers inspirés de la culture pop, de la musique, du sport et des passions du quotidien.</p></article>
            <article className="home-info"><div className="info-icon">◎</div><h3>Apprentissage accessible</h3><p>Des explications, des découvertes et des formats variés pour apprendre naturellement.</p></article>
            <article className="home-info"><div className="info-icon">↗</div><h3>Progression personnelle</h3><p>Des défis, des idées et la Snipling Mentality pour passer de la curiosité à l'action.</p></article>
          </div>
        </section>
        <section className="wrap home-section">
          <div className="eyebrow">DÉCOUVRE DimensionVerse</div>
          <h2>Choisis ton prochain univers.</h2>
          <p className="muted">Manga / Anime, musique, sport, technologie, culture pop et bien plus.</p>
          <Link className="read" href="/auth?mode=signup">Rejoindre DimensionVerse ↗</Link>
        </section>
      </main>
      <footer><div className="wrap">© 2026 DimensionVerse — Entertain · Learn · Evolve · <Link href="/vision">Snipling Mentality</Link></div></footer>
    </>
  );
}