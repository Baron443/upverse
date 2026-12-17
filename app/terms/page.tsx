import type { Metadata } from "next";
import Link from "next/link";
import LegalLayout from "@/components/legal-layout";

export const metadata: Metadata = {
  title: "Conditions d'utilisation",
  description: "Les règles d'accès et d'utilisation de la plateforme DimensionVerse.",
  robots: { index: true, follow: true }
};

export default function TermsPage() {
  return <LegalLayout title="Conditions d'utilisation">
    <p>En accédant à DimensionVerse ou en créant un compte, vous acceptez les présentes conditions. Si vous ne les acceptez pas, n'utilisez pas le service.</p>
    <h2>1. À propos du service</h2>
    <p>DimensionVerse est une plateforme en évolution consacrée à la découverte, au divertissement, à la culture et à l'apprentissage. Certaines fonctionnalités peuvent être expérimentales, indisponibles ou modifiées pendant le développement.</p>
    <h2>2. Compte utilisateur</h2>
    <p>Vous devez fournir des informations exactes, protéger vos moyens de connexion et ne pas usurper l'identité d'une autre personne. Le pseudo est unique et doit respecter les règles affichées lors de sa création. Vous êtes responsable de l'activité effectuée depuis votre compte, sauf utilisation non autorisée signalée rapidement.</p>
    <h2>3. Utilisation acceptable</h2>
    <p>Vous vous engagez à ne pas utiliser DimensionVerse pour publier ou transmettre des contenus illégaux, menaçants, haineux, harcelants, frauduleux, portant atteinte à la vie privée ou aux droits d'autrui, ni pour diffuser des logiciels malveillants, du spam ou tenter de compromettre le service.</p>
    <h2>4. Contenus publiés par les utilisateurs</h2>
    <p>Vous conservez les droits que vous détenez sur vos contenus. En publiant un contenu, vous autorisez DimensionVerse à l'héberger, le reproduire et l'afficher dans la mesure nécessaire au fonctionnement du service. Vous garantissez disposer des droits et autorisations nécessaires. Vous pouvez demander le retrait d'un contenu ou signaler un abus à l'adresse de contact.</p>
    <h2>5. Propriété intellectuelle</h2>
    <p>Les éléments propres à DimensionVerse — notamment son nom, son identité visuelle, ses textes, son interface et ses logiciels — sont protégés par les règles applicables. Aucun droit de propriété n'est transféré par la simple utilisation du service. Les marques et contenus de tiers restent la propriété de leurs titulaires.</p>
    <h2>6. Modération et disponibilité</h2>
    <p>DimensionVerse peut retirer un contenu, limiter une fonctionnalité ou suspendre un compte en cas de violation des présentes conditions, de risque pour les utilisateurs ou d'obligation légale. Le service est fourni en l'état et peut connaître des interruptions, mises à jour ou évolutions.</p>
    <h2>7. Services tiers</h2>
    <p>La connexion Google ou Facebook et certains services techniques dépendent de prestataires tiers. Leur disponibilité et leurs conditions propres ne sont pas contrôlées par DimensionVerse.</p>
    <h2>8. Responsabilité</h2>
    <p>Vous restez responsable de votre utilisation du service et des contenus que vous publiez. Dans les limites permises par la loi, DimensionVerse ne garantit pas l'absence d'interruption ni l'exactitude de tous les contenus publiés par des tiers. Aucune disposition des présentes ne limite une responsabilité qui ne pourrait légalement être exclue.</p>
    <h2>9. Suppression du compte</h2>
    <p>Vous pouvez demander la suppression de votre compte depuis votre profil ou en suivant la procédure décrite sur la page <Link href="/data-deletion">Suppression des données</Link>.</p>
    <h2>10. Modifications et droit applicable</h2>
    <p>Les conditions peuvent être mises à jour pour refléter les évolutions du service ou du droit. Les règles impératives applicables dans votre pays de résidence demeurent réservées. Pour toute question, contactez l'adresse indiquée en bas de cette page.</p>
  </LegalLayout>;
}