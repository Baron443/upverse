import type { Metadata } from "next";
import LegalLayout from "@/components/legal-layout";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description: "Comment UPVERSE collecte et traite les données personnelles.",
  robots: { index: true, follow: true }
};

export default function PrivacyPage() {
  return <LegalLayout title="Politique de confidentialité">
    <p>Cette politique décrit les données personnelles qu'UPVERSE traite lorsque vous consultez le site, créez un compte ou utilisez ses fonctionnalités.</p>
    <h2>1. Responsable et contact</h2>
    <p>UPVERSE est un projet numérique en développement. Pour toute question relative aux données personnelles, contactez <a href="mailto:jordanbrent443@gmail.com">jordanbrent443@gmail.com</a>. Aucun délégué à la protection des données distinct n'est actuellement désigné.</p>
    <h2>2. Données traitées</h2>
    <ul>
      <li>Compte : adresse e-mail ou numéro de téléphone, identifiant de compte et méthode de connexion.</li>
      <li>Profil : pseudo, nom affiché, photo de profil et langue préférée.</li>
      <li>Utilisation : favoris, progression, interactions et publications communautaires lorsque ces fonctions sont activées.</li>
      <li>Technique : informations de session, journaux de sécurité et diagnostics nécessaires au fonctionnement.</li>
    </ul>
    <h2>3. Connexion Google et Facebook</h2>
    <p>Si vous choisissez Google ou Facebook, le fournisseur traite votre authentification selon ses propres règles et transmet à UPVERSE les données autorisées, par exemple un identifiant, un nom, une adresse e-mail ou une photo. UPVERSE ne reçoit pas votre mot de passe Google ou Facebook.</p>
    <h2>4. Finalités</h2>
    <p>Les données servent à créer et sécuriser votre compte, afficher votre profil, fournir les fonctionnalités demandées, mémoriser vos préférences, répondre aux demandes d'assistance et prévenir les abus.</p>
    <h2>5. Prestataires et transferts</h2>
    <p>UPVERSE utilise Supabase pour l'authentification, la base de données et le stockage, ainsi que Google ou Meta lorsque vous choisissez ces moyens de connexion. Ces prestataires traitent certaines données pour fournir leurs services. Selon la localisation de leurs infrastructures, des données peuvent être traitées hors de votre pays. La région d'hébergement et les informations contractuelles seront précisées avant la mise en production publique.</p>
    <h2>6. Partage et vente</h2>
    <p>UPVERSE ne vend pas les données personnelles des utilisateurs. Les données sont communiquées aux prestataires nécessaires au service, lorsque vous activez une intégration, si la loi l'exige ou pour protéger la sécurité et les droits des utilisateurs.</p>
    <h2>7. Conservation et sécurité</h2>
    <p>Les données sont conservées pendant la durée nécessaire au fonctionnement du compte et aux finalités décrites, puis supprimées ou anonymisées lorsque cela est possible, sous réserve d'obligations légales ou de sécurité. Des mesures techniques et organisationnelles raisonnables sont mises en place, sans pouvoir garantir une sécurité absolue.</p>
    <h2>8. Vos droits et vos choix</h2>
    <p>Vous pouvez demander l'accès, la rectification ou la suppression de vos données et retirer un consentement lorsque le traitement repose sur celui-ci. Écrivez à l'adresse de contact ci-dessus ou suivez la procédure de la page <a href="/data-deletion">Suppression des données</a>.</p>
    <h2>9. Cookies et stockage local</h2>
    <p>Le service utilise les cookies nécessaires à la session d'authentification et au fonctionnement du site. Des préférences d'interface peuvent être conservées sur votre appareil. Tout outil d'analyse ou de publicité ajouté ultérieurement sera décrit dans une version actualisée de cette politique.</p>
    <h2>10. Mise à jour</h2>
    <p>Cette politique pourra évoluer lorsque les fonctionnalités, les prestataires ou les obligations applicables changeront. La date de mise à jour sera indiquée ici.</p>
  </LegalLayout>;
}