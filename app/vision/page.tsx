import type { Metadata } from "next";

export const metadata: Metadata = { title: "Notre vision", description: "La vision et la Snipling Mentality d'UPVERSE." };

export default function VisionPage() {
  return (
    <main className="container page-shell legal-page">
      <div className="eyebrow">WHY WE EXIST</div>
      <h1 className="page-title">Un univers pour rester curieux et progresser.</h1>
      <p>UPVERSE est un espace numérique qui associe divertissement, culture, découverte et apprentissage. L'objectif n'est pas de surcharger l'utilisateur, mais de lui donner envie d'explorer, de comprendre et d'agir.</p>
      <h2>La Snipling Mentality</h2>
      <p>Une approche fondée sur la précision, la polyvalence et la maîtrise de l'action : rester concentré sur l'essentiel, développer plusieurs compétences et transformer les idées en résultats.</p>
      <h2>Notre expérience</h2>
      <p>Des univers thématiques, des contenus, des quiz, des défis, des favoris, des parcours d'apprentissage et une communauté modérée. La lecture vocale aide également les utilisateurs qui préfèrent écouter certains contenus.</p>
      <h2>Notre engagement</h2>
      <p>Rendre la découverte stimulante et l'apprentissage plus accessible, sans sacrifier la rigueur, la sécurité et le respect des utilisateurs.</p>
    </main>
  );
}