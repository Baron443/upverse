import Link from "next/link";

const pillars = [
  { icon: "◈", title: "Explore tes passions", text: "Culture pop, manga et anime, musique, sport, technologie et bien d'autres univers." },
  { icon: "⌘", title: "Apprends autrement", text: "Des contenus accessibles, des quiz et des défis pour nourrir ta curiosité." },
  { icon: "↗", title: "Évolue à ton rythme", text: "Une expérience conçue pour progresser sans pression, avec précision et constance." }
];

export default function HomePage() {
  return (
    <main>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="eyebrow">ENTERTAIN · LEARN · EVOLVE</div>
            <h1>Un univers.<br /><span>Mille façons</span><br />d'évoluer.</h1>
            <p className="hero-copy">UPVERSE rassemble divertissement, culture et apprentissage dans un même espace. Découvre de nouvelles idées, approfondis tes passions et développe ton potentiel.</p>
            <div className="hero-actions">
              <Link className="button" href="/auth?mode=signup">Créer mon compte ↗</Link>
              <Link className="button button-outline" href="/explore">Explorer les univers</Link>
            </div>
            <p className="auth-note">PRECISION IN FOCUS, POWER IN ACTION.</p>
          </div>
          <div className="hero-visual" aria-hidden="true">
            <div className="hero-orb" />
            <div className="float-card float-one">01 / CURIOSITÉ<strong>Explore le monde.</strong></div>
            <div className="float-card float-two">02 / PROGRESSION<strong>Un pas après l'autre.</strong></div>
            <div className="float-card float-three">03 / CRÉATIVITÉ<strong>Ose imaginer.</strong></div>
          </div>
        </div>
      </section>
      <section className="container section">
        <div className="eyebrow">L'ESPRIT UPVERSE</div>
        <h2>Du plaisir. Du savoir. Du mouvement.</h2>
        <div className="grid-cards">
          {pillars.map((pillar) => (
            <article className="card" key={pillar.title}>
              <div className="card-icon" aria-hidden="true">{pillar.icon}</div>
              <h3>{pillar.title}</h3>
              <p>{pillar.text}</p>
            </article>
          ))}
        </div>
        <div className="hero-actions"><Link className="button button-secondary" href="/vision">Découvrir notre vision</Link><Link className="button" href="/auth?mode=signup">Rejoindre UPVERSE</Link></div>
      </section>
    </main>
  );
}