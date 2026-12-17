"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function DeletionRequestForm() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit() {
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const supabase = createClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (!user) {
        setError("Connecte-toi pour envoyer une demande depuis cette page.");
        return;
      }

      const { data: pending, error: readError } = await supabase
        .from("account_deletion_requests")
        .select("id")
        .eq("user_id", user.id)
        .in("status", ["requested", "in_review"])
        .limit(1);
      if (readError) throw readError;
      if (pending?.length) {
        setMessage("Une demande est déjà enregistrée pour ce compte. L'équipe UPVERSE doit la traiter.");
        return;
      }

      const { error: insertError } = await supabase
        .from("account_deletion_requests")
        .insert({ user_id: user.id, status: "requested" });
      if (insertError) throw insertError;
      setMessage("Ta demande a été enregistrée. Elle sera traitée par l'équipe UPVERSE ; ton compte n'est pas supprimé automatiquement.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Impossible d'enregistrer la demande.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card">
      <p className="muted">Cette option nécessite une session UPVERSE active.</p>
      <button className="button" type="button" onClick={submit} disabled={busy}>{busy ? "Enregistrement…" : "Demander la suppression de mon compte"}</button>
      {message ? <p className="auth-success" role="status">{message}</p> : null}
      {error ? <p className="auth-error" role="alert">{error} <Link href="/auth?mode=login">Se connecter</Link></p> : null}
    </section>
  );
}