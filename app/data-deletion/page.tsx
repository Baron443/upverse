import type { Metadata } from "next";
import LegalLayout from "@/components/legal-layout";
import DeletionRequestForm from "@/components/deletion-request-form";

export const metadata: Metadata = {
  title: "Suppression des données",
  description: "Comment demander la suppression de votre compte et de vos données UPVERSE.",
  robots: { index: true, follow: true }
};

export default function DataDeletionPage() {
  return <LegalLayout title="Suppression des données utilisateur">
    <p>Vous pouvez demander la suppression de votre compte UPVERSE et des données personnelles qui y sont associées.</p>
    <h2>Option 1 — Depuis votre compte</h2>
    <p>Si vous êtes connecté, vous pouvez enregistrer une demande de suppression à l'aide du formulaire ci-dessous. Cette demande est transmise à l'équipe UPVERSE pour traitement ; elle ne supprime pas instantanément votre compte.</p>
    <DeletionRequestForm />
    <h2>Option 2 — Par e-mail</h2>
    <p>Envoyez un message à <a href="mailto:jordanbrent443@gmail.com?subject=Demande%20de%20suppression%20des%20donn%C3%A9es%20UPVERSE">jordanbrent443@gmail.com</a> avec l'objet « Demande de suppression des données UPVERSE ». Indiquez l'adresse e-mail ou le numéro associé au compte et votre pseudo, si vous le connaissez. N'envoyez jamais votre mot de passe ni un code de connexion.</p>
    <h2>Vérification et traitement</h2>
    <p>Nous pouvons demander des informations raisonnables pour vérifier que la demande provient du titulaire du compte. Après vérification, l'équipe traitera la suppression ou l'anonymisation des données personnelles dans la mesure permise par les contraintes techniques et les obligations légales. Certaines informations minimales peuvent être conservées temporairement lorsqu'une conservation est nécessaire pour respecter la loi, traiter un litige, prévenir la fraude ou assurer la sécurité.</p>
    <h2>Données concernées</h2>
    <p>La demande peut concerner le profil, les coordonnées de connexion, la photo stockée, les favoris, les préférences et les données d'activité associées au compte. Les contenus publics ou partagés peuvent nécessiter un traitement particulier.</p>
    <h2>Confirmation</h2>
    <p>UPVERSE confirme la réception de la demande et vous informe de son traitement par e-mail. La demande n'est pas considérée comme achevée tant que l'équipe ne vous a pas confirmé sa réalisation.</p>
  </LegalLayout>;
}