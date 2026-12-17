"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Mode = "signup" | "login";
type Channel = "email" | "phone";

export default function AuthForm({ initialMode, initialError, nextPath }: { initialMode: Mode; initialError: string; nextPath: string }) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [channel, setChannel] = useState<Channel>("email");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(initialError ? "La connexion n'a pas abouti. Vérifie le fournisseur puis réessaie." : "");
  const supabase = createClient();
  const router = useRouter();

  function status(value: string, failed = false) {
    setMessage(failed ? "" : value);
    setError(failed ? value : "");
  }

  async function sendCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    status("Envoi du code…");
    try {
      const result = channel === "email"
        ? await supabase.auth.signInWithOtp({ email: email.trim().toLowerCase(), options: { shouldCreateUser: mode === "signup" } })
        : await supabase.auth.signInWithOtp({ phone: phone.trim(), options: { shouldCreateUser: mode === "signup" } });
      if (result.error) throw result.error;
      setCodeSent(true);
      status(channel === "email" ? "Code envoyé. Consulte ta boîte de réception et tes courriers indésirables." : "Code envoyé par SMS. Saisis les chiffres reçus.");
    } catch (cause) {
      status(cause instanceof Error ? cause.message : "Impossible d'envoyer le code.", true);
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    status("Vérification…");
    try {
      const result = channel === "email"
        ? await supabase.auth.verifyOtp({ email: email.trim().toLowerCase(), token: code.trim(), type: "email" })
        : await supabase.auth.verifyOtp({ phone: phone.trim(), token: code.trim(), type: "sms" });
      if (result.error) throw result.error;
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw new Error("Session non confirmée. Recommence la connexion.");
      const { data: profile, error: profileError } = await supabase.from("profiles").select("username").eq("id", user.id).maybeSingle();
      if (profileError) throw profileError;
      router.replace(profile?.username ? nextPath : "/auth/complete-profile?next=" + encodeURIComponent(nextPath));
      router.refresh();
    } catch (cause) {
      status(cause instanceof Error ? cause.message : "Code invalide ou expiré.", true);
    } finally {
      setBusy(false);
    }
  }

  async function social(provider: "google" | "facebook") {
    setBusy(true);
    status("Redirection vers le fournisseur sécurisé…");
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: window.location.origin + "/auth/callback?next=" + encodeURIComponent(nextPath) }
      });
      if (oauthError) throw oauthError;
    } catch (cause) {
      status(cause instanceof Error ? cause.message : "Connexion sociale indisponible.", true);
      setBusy(false);
    }
  }

  function changeMode(next: Mode) {
    setMode(next);
    setCodeSent(false);
    setCode("");
    status("");
  }

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <a className="brand" href="/"><span className="brand-mark">U</span><span>UP<span className="brand-accent">VERSE</span></span></a>
        <div className="eyebrow" style={{ marginTop: 22 }}>ENTERTAIN · LEARN · EVOLVE</div>
        <h1>{mode === "signup" ? "Rejoins ton univers." : "Heureux de te revoir."}</h1>
        <p className="muted">{mode === "signup" ? "Crée ton compte UPVERSE en quelques instants." : "Connecte-toi pour retrouver ton espace personnel."}</p>
        <div className="auth-tabs">
          <button type="button" className={mode === "signup" ? "active" : ""} onClick={() => changeMode("signup")}>Créer un compte</button>
          <button type="button" className={mode === "login" ? "active" : ""} onClick={() => changeMode("login")}>Se connecter</button>
        </div>
        {!codeSent ? <>
          <div className="auth-provider-grid">
            <button className="auth-provider" type="button" disabled={busy} onClick={() => social("google")}>Continuer avec Google</button>
            <button className="auth-provider" type="button" disabled={busy} onClick={() => social("facebook")}>Continuer avec Facebook</button>
          </div>
          <div className="auth-divider">OU PAR CODE DE VÉRIFICATION</div>
          <div className="auth-tabs">
            <button type="button" className={channel === "email" ? "active" : ""} onClick={() => { setChannel("email"); status(""); }}>E-mail</button>
            <button type="button" className={channel === "phone" ? "active" : ""} onClick={() => { setChannel("phone"); status(""); }}>Téléphone</button>
          </div>
          <form className="auth-fields" onSubmit={sendCode}>
            {channel === "email" ? (
              <label>Adresse e-mail<input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="toi@exemple.com" /></label>
            ) : (
              <label>Numéro international<input type="tel" autoComplete="tel" required value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+24206XXXXXXX" pattern="\+[1-9][0-9]{7,14}" /></label>
            )}
            <button className="auth-submit" type="submit" disabled={busy}>{busy ? "Patiente…" : "Recevoir mon code"}</button>
          </form>
        </> : (
          <form className="auth-fields" onSubmit={verifyCode}>
            <label>Code à usage unique<input inputMode="numeric" autoComplete="one-time-code" required minLength={6} maxLength={8} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))} placeholder="Saisis le code reçu" /></label>
            <button className="auth-submit" type="submit" disabled={busy || code.length < 6}>{busy ? "Vérification…" : "Vérifier et continuer"}</button>
            <button className="button button-outline" type="button" onClick={() => { setCodeSent(false); setCode(""); status(""); }}>Changer d'adresse ou de numéro</button>
          </form>
        )}
        {error ? <p className="auth-error" role="alert">{error}</p> : null}
        {message ? <p className="auth-success" role="status">{message}</p> : null}
        <p className="auth-note">En continuant, tu acceptes les <a href="/terms">conditions d'utilisation</a> et la <a href="/privacy">politique de confidentialité</a>. Après la première connexion, un pseudo unique sera demandé.</p>
      </section>
    </main>
  );
}