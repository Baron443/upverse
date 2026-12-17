import type { Metadata } from "next";
import LegalLayout from "@/components/legal-layout";

export const metadata: Metadata = {
  title: "Conditions d'utilisation",
  description: "Les règles d'accès et d'utilisation de la plateforme UPVERSE.",
  robots: { index: true, follow: true }
};

export default function TermsPage() {
  return <LegalLayout title="Conditions d'utilisation">
    <p>En accédant à UPVERSE ou en créant un compte, vous acceptez les présentes conditions. Si vous ne les acceptez pas, n'utilisez pas le service.</p>
    <h2>1. Le service</h2>
    <p>UPVERSE est une plateforme en évolution consacrée au divertissement, à la culture, à la découverte et à l'apprentissage. Certaines fonctionnalités peuvent être expérimentales, indisponibles ou modifiées pendant le développement.</p>
    <h2>2. Compte utilisateur</h2>
    <p>Vous devez fournir des informations exactes, protéger vos moyens de connexion et ne pas usurper l'identité d'autrui. Le pseudo public est unique. Vous êtes responsable de l'activité effectuée depuis votre compte et devez signaler rapidement toute utilisation non autorisée.</p>
    <h2>3. Utilisation acceptable</h2>
    <p>Vous ne devez pas publier de contenus illégaux, menaçants, haineux, harcelants, frauduleux, portant atteinte à la vie privée ou aux droits d'autrui. Il est interdit de diffuser des logiciels malveillants, du spam ou de tenter de compromettre le service.</p>
    <h2>4. Contenus des utilisateurs</h2>
    <p>Vous conservez les droits que vous détenez sur vos contenus. En publiant un contenu, vous autorisez UPVERSE à l'héberger, le reproduire et l'afficher dans la mesure nécessaire au fonctionnement du service. Vous garantissez disposer des droits nécessaires. Vous pouvez signaler un abus à l'adresse de contact.</p>
    <h2>5. Propriété intellectuelle</h2>
    <p>Les éléments propres à UPVERSE — nom, identité visuelle, textes, interface et logiciels — sont protégés par les règles applicables. Aucun droit de propriété n'est transféré par la simple utilisation du service. Les marques et contenus de tiers restent la propriété de leurs titulaires.</p>
    <h2>6. Modération et disponibilité</h2>
    <p>UPVERSE peut retirer un contenu ou suspendre un compte en cas de violation des présentes conditions, de risque pour les utilisateurs ou d'obligation légale. Le service peut connaître des interruptions, mises à jour ou évolutions.</p>
    <h2>7. Services tiers</h2>
    <p>La connexion Google ou Facebook et certains services techniques dépendent de prestataires tiers. Leur disponibilité et leurs conditions propres ne sont pas contrôlées par UPVERSE.</p>
    <h2>8. Responsabilité</h2>
    <p>Vous restez responsable de votre utilisation du service et des contenus que vous publiez. Dans les limites permises par la loi, UPVERSE ne garantit pas l'absence d'interruption ni l'exactitude de tous les contenus publiés par des tiers. Aucune disposition ne limite une responsabilité qui ne pourrait légalement être exclue.</p>
    <h2>9. Fermeture du compte</h2>
    <p>Vous pouvez demander la suppression de votre compte en suivant la procédure décrite dans la page <a href="/data-deletion">Suppression des données</a>.</p>
    <h2>10. Modifications et droit applicable</h2>
    <p>Les conditions peuvent être mises à jour pour refléter les évolutions du service ou du droit. Les règles impératives applicables dans votre pays de résidence demeurent réservées. Pour toute question, contactez l'adresse indiquée en bas de cette page.</p>
  </LegalLayout>;
}