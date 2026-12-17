import type { Metadata } from "next";
import LegalLayout from "@/components/legal-layout";

export const metadata: Metadata = {
  title: "Suppression des données utilisateur",
  description: "Comment demander la suppression de votre compte et de vos données DimensionVerse.",
  robots: { index: true, follow: true }
};

export default function DataDeletionPage() {
  return <LegalLayout title="Suppression des données utilisateur">
    <p>Vous pouvez demander la suppression de votre compte DimensionVerse et des données personnelles qui y sont associées.</p>
    <h2>Option 1 — Depuis votre compte</h2>
    <ol><li>Connectez-vous à DimensionVerse.</li><li>Ouvrez votre profil et la rubrique « Suppression du compte ».</li><li>Cliquez sur « Demander la suppression » et confirmez votre demande.</li></ol>
    <p>La demande est enregistrée pour traitement par l'équipe DimensionVerse. L'envoi de la demande ne supprime pas instantanément le compte.</p>
    <h2>Option 2 — Par e-mail</h2>
    <p>Envoyez un message à <a href="mailto:jordanbrent443@gmail.com?subject=Demande%20de%20suppression%20des%20donn%C3%A9es%20DimensionVerse">jordanbrent443@gmail.com</a> avec l'objet « Demande de suppression des données DimensionVerse ». Indiquez l'adresse e-mail ou le numéro associé au compte et votre pseudo, si vous le connaissez. N'envoyez jamais votre mot de passe ni un code de connexion.</p>
    <h2>Vérification et traitement</h2>
    <p>Nous pouvons demander des informations raisonnables pour vérifier que la demande provient du titulaire du compte. Après vérification, nous supprimerons ou anonymiserons les données personnelles liées au compte, dans la mesure permise par les contraintes techniques et les obligations légales. Certaines informations minimales peuvent être conservées temporairement lorsqu'une conservation est nécessaire pour respecter la loi, traiter un litige, prévenir la fraude ou assurer la sécurité.</p>
    <h2>Données concernées</h2>
    <p>La demande peut concerner le profil, les coordonnées de connexion, la photo stockée, les favoris, les préférences et les données d'activité associées au compte. Les contenus déjà rendus publics ou partagés peuvent nécessiter un traitement particulier ; nous vous préciserons les éventuelles limites.</p>
    <h2>Délai et confirmation</h2>
    <p>DimensionVerse confirme la réception de la demande et vous informe de son traitement par e-mail. Le délai dépend de la vérification de l'identité, du volume de données et des obligations applicables. Pour toute question, écrivez à l'adresse indiquée en bas de cette page.</p>
  </LegalLayout>;
}