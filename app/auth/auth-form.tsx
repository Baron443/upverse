"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Mode = "signup" | "login";
type Channel = "email" | "phone";

export default function AuthForm({ initialMode, initialError }: { initialMode: Mode; initialError: string }) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [channel, setChannel] = useState<Channel>("email");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(initialError ? "La connexion n'a pas abouti. Réessaie." : "");
  const [error, setError] = useState("");
  const supabase = createClient();
  const router = useRouter();

  function setStatus(text: string, isError = false) {
    setMessage(isError ? "" : text);
    setError(isError ? text : "");
  }

  async function continueAfterVerification() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("La session n'a pas pu être vérifiée. Recommence.");
    const { data: profile, error: profileError } = await supabase.from("profiles")
      .select("username").eq("id", user.id).maybeSingle();
    if (profileError) throw profileError;
    router.replace(profile?.username ? "/app" : "/auth/complete-profile");
    router.refresh();
  }

  async function startEmailOtp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setStatus("Envoi du code de vérification…");
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim().toLowerCase(),
        options: { shouldCreateUser: mode === "signup" }
      });
      if (error) throw error;
      setCodeSent(true);
      setStatus("Un code de sécurité vient d'être envoyé à cette adresse. Consulte ta boîte de réception et saisis le code ici.");
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Impossible d'envoyer le code.", true);
    } finally { setBusy(false); }
  }

  async function startPhoneOtp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^\+[1-9]\d{7,14}$/.test(phone.trim())) {
      setStatus("Utilise le format international, par exemple +24206XXXXXXX.", true); return;
    }
    setBusy(true); setStatus("Envoi du code SMS…");
    try {
      const { error } = await supabase.auth.signInWithOtp({
        phone: phone.trim(),
        options: { shouldCreateUser: mode === "signup" }
      });
      if (error) throw error;
      setCodeSent(true);
      setStatus("Code envoyé par SMS. Saisis les chiffres reçus.");
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Impossible d'envoyer le SMS.", true);
    } finally { setBusy(false); }
  }

  async function verifyCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setStatus("Vérification du code…");
    try {
      const result = channel === "email"
        ? await supabase.auth.verifyOtp({ email: email.trim().toLowerCase(), token: code.trim(), type: "email" })
        : await supabase.auth.verifyOtp({ phone: phone.trim(), token: code.trim(), type: "sms" });
      if (result.error) throw result.error;
      await continueAfterVerification();
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Code invalide ou expiré.", true);
    } finally { setBusy(false); }
  }

  async function social(provider: "google" | "facebook" | "apple") {
    setBusy(true); setStatus("Redirection vers le fournisseur sécurisé…");
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: window.location.origin + "/auth/callback" }
      });
      if (error) throw error;
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Connexion indisponible.", true);
      setBusy(false);
    }
  }

  function changeMode(next: Mode) {
    setMode(next); setCodeSent(false); setCode(""); setStatus("");
  }

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <a className="brand" href="/">UP<span>VERSE</span></a>
        <div className="eyebrow" style={{marginTop:22}}>ENTERTAIN · LEARN · EVOLVE</div>
        <h1>{mode === "signup" ? "Rejoins ton univers." : "Heureux de te revoir."}</h1>
        <p className="muted">{mode === "signup" ? "Crée ton compte UPVERSE en quelques instants." : "Connecte-toi pour retrouver ton espace personnel."}</p>
        <div className="auth-tabs">
          <button type="button" className={mode === "signup" ? "active" : ""} onClick={() => changeMode("signup")}>Créer un compte</button>
          <button type="button" className={mode === "login" ? "active" : ""} onClick={() => changeMode("login")}>Se connecter</button>
        </div>
        {!codeSent && <>
          <div className="auth-provider-grid">
            <button className="auth-provider" type="button" disabled={busy} onClick={() => social("google")}>Google</button>
            <button className="auth-provider" type="button" disabled={busy} onClick={() => social("facebook")}>Facebook</button>
            <button className="auth-provider" type="button" disabled={busy} onClick={() => social("apple")}>Apple</button>
          </div>
          <div className="auth-divider">OU AVEC UN CODE DE VÉRIFICATION</div>
          <div className="auth-tabs">
            <button type="button" className={channel === "email" ? "active" : ""} onClick={() => {setChannel("email");setStatus("");}}>Adresse e-mail</button>
            <button type="button" className={channel === "phone" ? "active" : ""} onClick={() => {setChannel("phone");setStatus("");}}>Téléphone</button>
          </div>
          {channel === "email" ? (
            <form className="auth-fields" onSubmit={startEmailOtp}>
              <label>Adresse e-mail<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="toi@exemple.com" /></label>
              <button className="auth-submit" type="submit" disabled={busy}>{busy ? "Patiente…" : "Recevoir mon code e-mail"}</button>
            </form>
          ) : (
            <form className="auth-fields" onSubmit={startPhoneOtp}>
              <label>Numéro de téléphone<input type="tel" autoComplete="tel" required value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+24206XXXXXXX" /></label>
              <button className="auth-submit" type="submit" disabled={busy}>{busy ? "Patiente…" : "Recevoir mon code SMS"}</button>
            </form>
          )}
        </>}
        {codeSent && (
          <form className="auth-fields" onSubmit={verifyCode}>
            <label>Code de sécurité à usage unique<input inputMode="numeric" autoComplete="one-time-code" required minLength={6} maxLength={8} value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,""))} placeholder="Saisis le code reçu" /></label>
            <button className="auth-submit" type="submit" disabled={busy || code.length < 6}>{busy ? "Vérification…" : "Vérifier et continuer"}</button>
            <button className="auth-secondary" type="button" disabled={busy} onClick={()=>{setCodeSent(false);setCode("");setStatus("");}}>Changer d'adresse ou de numéro</button>
          </form>
        )}
        {error && <p className="auth-error" role="alert">{error}</p>}
        {message && <p className="auth-success" role="status">{message}</p>}
        <p className="auth-note">En continuant, tu acceptes les conditions d'utilisation et la politique de confidentialité d'UPVERSE. Les connexions Google, Facebook et Apple sont vérifiées directement par leurs fournisseurs. Un pseudo unique sera demandé lors de la première connexion.</p>
        <p className="auth-note" style={{textAlign:"center",marginTop:18}}>
          {mode === "signup" ? <>Tu as déjà un compte ? <button type="button" className="read" onClick={()=>changeMode("login")}>Se connecter</button></> : <>Tu n'as pas encore de compte ? <button type="button" className="read" onClick={()=>changeMode("signup")}>Créer un compte</button></>}
        </p>
      </section>
    </main>
  );
}