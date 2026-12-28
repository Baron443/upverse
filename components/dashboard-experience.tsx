"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Category = { slug: string; name: string };
type Stats = {
  totalMinutes: number;
  activeDays: number;
  quizzes: number;
  challengesDone: number;
  lessonsDone: number;
  communityPosts: number;
  categories: { slug: string; name: string; minutes: number }[];\n  activityByDay: { date: string; minutes: number }[];
};

type Props = {
  initialMode: "classic" | "ninja" | "curve" | "diagram";
  initialBlur: number;
  initialInterests: string[];
  categories: Category[];
  stats: Stats;
};

const attributes = [
  { label: "Exploration", key: "exploration", hint: "Univers visités" },
  { label: "Connaissances", key: "knowledge", hint: "Quiz réalisés" },
  { label: "Discipline", key: "discipline", hint: "Jours actifs" },
  { label: "Persévérance", key: "perseverance", hint: "Défis terminés" },
  { label: "Apprentissage", key: "learning", hint: "Leçons terminées" },
  { label: "Communauté", key: "community", hint: "Publications" }
] as const;

function Radar({ values }: { values: number[] }) {
  const center = 150;
  const radius = 105;
  const angle = (index: number) => (Math.PI * 2 * index) / 6 - Math.PI / 2;
  const point = (index: number, value: number) => {
    const a = angle(index);
    const r = radius * (Math.max(0, Math.min(100, value)) / 100);
    return `${center + Math.cos(a) * r},${center + Math.sin(a) * r}`;
  };
  const polygon = values.map((v, i) => point(i, v)).join(" ");
  return (
    <svg viewBox="0 0 300 300" role="img" aria-label="Radar des indicateurs de progression" className="ninja-radar">
      {[20, 40, 60, 80, 100].map(level => <polygon key={level} points={attributes.map((_, i) => point(i, level)).join(" ")} className="radar-grid" />)}
      {attributes.map((item, i) => <line key={item.key} x1={center} y1={center} x2={center + Math.cos(angle(i)) * radius} y2={center + Math.sin(angle(i)) * radius} className="radar-axis" />)}
      <polygon points={polygon} className="radar-value" />
      {values.map((v, i) => <circle key={i} cx={center + Math.cos(angle(i)) * radius * v / 100} cy={center + Math.sin(angle(i)) * radius * v / 100} r="4" className="radar-dot" />)}
      {attributes.map((item, i) => {
        const x = center + Math.cos(angle(i)) * 132;
        const y = center + Math.sin(angle(i)) * 132;
        return <text key={item.key} x={x} y={y} textAnchor="middle" dominantBaseline="middle" className="radar-label">{item.label}</text>;
      })}
    </svg>
  );
}

export default function DashboardExperience({ initialMode, initialBlur, initialInterests, categories, stats }: Props) {
  const [mode, setMode] = useState(initialMode);
  const [blur, setBlur] = useState(initialBlur);
  const [interests, setInterests] = useState(initialInterests);
  const [saved, setSaved] = useState("Enregistré");

  const values = useMemo(() => [
    Math.min(100, stats.categories.length * 18),
    Math.min(100, stats.quizzes * 12),
    Math.min(100, stats.activeDays * 4),
    Math.min(100, stats.challengesDone * 20),
    Math.min(100, stats.lessonsDone * 10),
    Math.min(100, stats.communityPosts * 20)
  ], [stats]);

  const save = useCallback(async (payload: Record<string, unknown>) => {
    setSaved("Enregistrement…");
    try {
    const response = await fetch("/api/member/preferences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    setSaved(response.ok ? "Enregistré" : "Échec de l’enregistrement");
    } catch {
      setSaved("Connexion indisponible");
    }
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty("--glass-blur", `${blur}px`);
    const timer = window.setTimeout(() => { void save({ background_blur: blur }); }, 350);
    return () => window.clearTimeout(timer);
  }, [blur, save]);

  const toggleInterest = (slug: string) => {
    const next = interests.includes(slug) ? interests.filter(item => item !== slug) : [...interests, slug];
    setInterests(next);
    void save({ interest_slugs: next });
  };

  const totalHours = Math.floor(stats.totalMinutes / 60);
  const remainingMinutes = stats.totalMinutes % 60;

  return (
    <main className="wrap dashboard-page">
      <section className="dashboard-heading">
        <div><div className="eyebrow">TON ESPACE PERSONNEL</div><h1>Ton évolution, en perspective.</h1><p>Observe ton activité, tes habitudes et les univers qui retiennent ton attention.</p></div>
        <div className="dashboard-switch" role="group" aria-label="Modèle du tableau de bord">
          <button className={mode === "classic" ? "active" : ""} onClick={() => { setMode("classic"); void save({ dashboard_view: "classic" }); }}>Classique</button>
          <button className={mode === "ninja" ? "active" : ""} onClick={() => { setMode("ninja"); void save({ dashboard_view: "ninja" }); }}>Radar</button>\n          <button className={mode === "curve" ? "active" : ""} onClick={() => { setMode("curve"); void save({ dashboard_view: "curve" }); }}>Courbe</button>\n          <button className={mode === "diagram" ? "active" : ""} onClick={() => { setMode("diagram"); void save({ dashboard_view: "diagram" }); }}>Diagramme</button>
        </div>
      </section>

      <section className="glass-control glass-surface">
        <div><strong>Liquid Glass</strong><span>Règle l’intensité du flou derrière les surfaces vitrées.</span></div>
        <label className="blur-control"><span>{blur}px</span><input type="range" min="0" max="32" step="1" value={blur} onChange={event => setBlur(Number(event.target.value))} aria-label="Intensité du flou d’arrière-plan" /></label>
        <small>{saved}</small>
      </section>

      {mode === "classic" ? (
        <>
          <section className="dashboard-stat-grid">
            <article className="dashboard-stat glass-surface"><span>Temps passé</span><strong>{totalHours} h {remainingMinutes} min</strong><small>Temps suivi sur UlimVerse</small></article>
            <article className="dashboard-stat glass-surface"><span>Jours actifs</span><strong>{stats.activeDays}</strong><small>Sur les 30 derniers jours</small></article>
            <article className="dashboard-stat glass-surface"><span>Quiz réalisés</span><strong>{stats.quizzes}</strong><small>Activités de connaissance</small></article>
            <article className="dashboard-stat glass-surface"><span>Défis terminés</span><strong>{stats.challengesDone}</strong><small>Progression personnelle</small></article>
          </section>
          <section className="dashboard-panel glass-surface">
            <div className="dashboard-panel-heading"><div><div className="eyebrow">RÉPARTITION</div><h2>Ton temps par univers</h2></div><span>30 derniers jours</span></div>
            {stats.categories.length ? <div className="time-bars">{stats.categories.map(item => {
              const max = Math.max(...stats.categories.map(category => category.minutes), 1);
              return <div className="time-row" key={item.slug}><div><strong>{item.name}</strong><span>{item.minutes} min</span></div><div className="time-track"><i style={{ width: `${Math.max(2, item.minutes / max * 100)}%` }} /></div></div>;
            })}</div> : <p className="dashboard-empty">Ton suivi commencera à se remplir au fil de tes visites.</p>}
          </section>
        </>
      ) : (
        <section className="ninja-layout">
          <article className="dashboard-panel glass-surface ninja-card">
            <div className="eyebrow">FICHE DE PROGRESSION</div><h2>Profil Shinobi</h2><p>Un radar inspiré des fiches de statistiques ninja. Les valeurs représentent des indicateurs d’activité mesurés, pas une note sur ta valeur personnelle.</p>
            <Radar values={values} />
            <div className="ninja-legend">{attributes.map((item, index) => <div key={item.key}><span>{item.label}</span><strong>{values[index]}<small>/100</small></strong></div>)}</div>
          </article>
          <article className="dashboard-panel glass-surface ninja-details"><div className="eyebrow">TES INDICATEURS</div><h2>Forces en développement</h2>
            {attributes.map((item, index) => <div className="ninja-stat-row" key={item.key}><div><strong>{item.label}</strong><span>{item.hint}</span></div><b>{values[index]}%</b><div className="time-track"><i style={{ width: `${values[index]}%` }} /></div></div>)}
            <p className="dashboard-footnote">Les indicateurs commencent à zéro et progressent uniquement avec des activités enregistrées. Ils ne mesurent pas encore la qualité réelle des réponses ou des apprentissages.</p>
          </article>
        </section>
      )}

      <section className="dashboard-panel glass-surface">
        <div className="dashboard-panel-heading"><div><div className="eyebrow">PERSONNALISATION</div><h2>Les univers qui t’intéressent</h2><p>Ces choix influencent l’ordre des recommandations de ton fil.</p></div></div>
        <div className="interest-chips">{categories.map(category => <button key={category.slug} className={interests.includes(category.slug) ? "selected" : ""} onClick={() => toggleInterest(category.slug)} aria-pressed={interests.includes(category.slug)}>{category.name}</button>)}</div>
      </section>
    </main>
  );
}
