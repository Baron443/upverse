import type { Metadata } from "next";
import Link from "next/link";
import LegalLayout from "@/components/legal-layout";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description: "Comment DimensionVerse traite et protège les données personnelles.",
  robots: { index: true, follow: true }
};

export default function PrivacyPage() {
  return <LegalLayout title="Politique de confidentialité">
    <p>Cette politique explique comment DimensionVerse collecte, utilise, conserve et protège les données personnelles lorsque vous consultez le site, créez un compte ou utilisez ses fonctionnalités.</p>
    <h2>1. Responsable et contact</h2>
    <p>DimensionVerse est un projet numérique en développement. Pour toute question relative aux données personnelles, contactez-nous à l'adresse indiquée en bas de cette page. Aucun délégué à la protection des données distinct n'est actuellement désigné.</p>
    <h2>2. Données traitées</h2>
    <ul><li>Données de compte : adresse e-mail ou numéro de téléphone, identifiant technique et méthode de connexion.</li><li>Données de profil : pseudo, nom affiché, photo et langue préférée.</li><li>Données d'utilisation : favoris, progression, interactions et contenus que vous choisissez de publier dans les espaces communautaires, lorsque ces fonctions sont activées.</li><li>Données de personnalisation et d'activité : univers sélectionnés, pages consultées, rubrique visitée et durée approximative de consultation afin d'établir des statistiques personnelles et d'adapter le fil de recommandations.</li><li>Données techniques nécessaires à la sécurité et au fonctionnement : journaux techniques, informations de session et données de diagnostic générées par l'hébergement ou les services utilisés.</li></ul>
    <h2>3. Connexion par des services tiers</h2>
    <p>Si vous choisissez Google ou Facebook, le fournisseur concerné traite votre authentification selon ses propres règles et transmet à DimensionVerse les informations autorisées par vos réglages et votre consentement, par exemple un identifiant, un nom, une adresse e-mail ou une photo. DimensionVerse ne reçoit pas votre mot de passe Google ou Facebook.</p>
    <h2>4. Finalités</h2>
    <p>Les données servent à créer et sécuriser votre compte, afficher votre profil, fournir les fonctionnalités demandées, mémoriser vos préférences, mesurer votre activité par rubrique, personnaliser les recommandations et le fil d'actualité, présenter vos indicateurs de progression, traiter les demandes d'assistance ou de suppression et prévenir les abus.</p>
    <h2>5. Prestataires et transferts</h2>
    <p>DimensionVerse utilise Supabase pour l'authentification, la base de données et le stockage, ainsi que des fournisseurs de connexion sociale lorsque vous les choisissez. Ces prestataires traitent certaines données pour fournir leurs services. Selon la configuration et la localisation de leurs infrastructures, des données peuvent être traitées hors de votre pays. La région d'hébergement et les informations contractuelles seront précisées lors de la mise en production.</p>
    <h2>6. Partage et vente</h2>
    <p>DimensionVerse ne vend pas les données personnelles des utilisateurs. Les données ne sont communiquées qu'aux prestataires nécessaires au service, lorsque vous utilisez une intégration, si la loi l'exige ou pour protéger les droits et la sécurité des utilisateurs et du service.</p>
    <h2>7. Conservation et sécurité</h2>
    <p>Les données sont conservées pendant la durée nécessaire au fonctionnement du compte et aux finalités décrites, puis supprimées ou anonymisées lorsque cela est possible, sous réserve d'obligations légales ou de sécurité. Des mesures techniques et organisationnelles raisonnables sont mises en place ; aucun système ne peut toutefois garantir une sécurité absolue.</p>
    <h2>8. Vos choix et vos droits</h2>
    <p>Vous pouvez modifier les informations de profil disponibles dans votre espace personnel, demander l'accès, la rectification ou la suppression de vos données, et retirer un consentement lorsque le traitement repose sur celui-ci. Écrivez à notre adresse de contact ou suivez la procédure décrite dans la page <Link href="/data-deletion">Suppression des données</Link>.</p>
    <h2>9. Cookies et technologies similaires</h2>
    <p>Le service utilise des cookies ou mécanismes de stockage nécessaires à la session d'authentification et au fonctionnement de l'interface. Des préférences locales, comme le thème d'affichage, peuvent être conservées sur votre appareil. Tout outil d'analyse ou de publicité ajouté ultérieurement devra être décrit dans une version actualisée de cette politique.</p>
    <h2>10. Mise à jour</h2>
    <p>Cette politique peut être modifiée lorsque les fonctionnalités, les prestataires ou les obligations applicables évoluent. La date de mise à jour sera indiquée sur cette page.</p>
  </LegalLayout>;
}