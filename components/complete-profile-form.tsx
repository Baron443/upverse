"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function CompleteProfileForm({ initialName, initialAvatar, nextPath }: { initialName: string; initialAvatar: string; nextPath: string }) {
  const [name, setName] = useState(initialName);
  const [username, setUsername] = useState("");
  const [avatar, setAvatar] = useState(initialAvatar);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const supabase = createClient();
  const router = useRouter();

  function chooseFile(next?: File) {
    if (!next) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(next.type)) {
      setError("Format accepté : JPG, PNG ou WebP.");
      return;
    }
    if (next.size > 2 * 1024 * 1024) {
      setError("La photo doit faire 2 Mo maximum.");
      return;
    }
    setFile(next);
    setAvatar(URL.createObjectURL(next));
    setError("");
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const clean = username.trim().replace(/^@/, "").toLowerCase();
    if (!/^[a-z0-9_]{3,20}$/.test(clean)) {
      setError("Le pseudo doit contenir 3 à 20 caractères : lettres, chiffres ou tiret bas.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw new Error("Session expirée. Reconnecte-toi.");

      const { data: available, error: checkError } = await supabase.rpc("username_available", { candidate: clean });
      if (checkError) throw checkError;
      if (!available) throw new Error("Ce pseudo est déjà utilisé. Choisis-en un autre.");

      let avatarUrl: string | null = avatar || null;
      if (file) {
        const extension = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
        const path = user.id + "/avatar." + extension;
        const { error: uploadError } = await supabase.storage.from("avatars").upload(path, file, {
          upsert: true, contentType: file.type, cacheControl: "3600"
        });
        if (uploadError) throw uploadError;
        avatarUrl = supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl;
      }

      const { error: updateError } = await supabase.from("profiles").update({
        username: clean,
        display_name: name.trim() || clean,
        avatar_url: avatarUrl
      }).eq("id", user.id);
      if (updateError) {
        if (updateError.code === "23505") throw new Error("Ce pseudo est déjà utilisé.");
        if (updateError.code === "23514") throw new Error("Le pseudo ne respecte pas le format autorisé.");
        throw updateError;
      }

      router.replace(nextPath);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Impossible d'enregistrer ton profil.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <div className="eyebrow">DERNIÈRE ÉTAPE</div>
        <h1>Personnalise ton profil.</h1>
        <p className="muted">Ton nom et ta photo ont été préremplis lorsqu'ils étaient transmis par ton fournisseur. Choisis maintenant ton pseudo unique.</p>
        <form className="auth-fields" onSubmit={save}>
          <div className="avatar-picker">
            <div className="avatar-preview" style={avatar ? { backgroundImage: 'url("' + avatar + '")', color: "transparent" } : undefined}>{avatar ? "" : (name || "U").slice(0, 1).toUpperCase()}</div>
            <div>
              <strong>Photo de profil</strong>
              <p className="auth-note">Facultative · JPG, PNG ou WebP · 2 Mo maximum.</p>
              <div className="avatar-actions">
                <label>Prendre une photo<input hidden type="file" accept="image/*" capture="user" onChange={(event) => chooseFile(event.target.files?.[0])} /></label>
                <label>Choisir une image<input hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => chooseFile(event.target.files?.[0])} /></label>
              </div>
            </div>
          </div>
          <label>Nom affiché<input maxLength={60} value={name} onChange={(event) => setName(event.target.value)} placeholder="Ton nom ou prénom" /></label>
          <label>Pseudo unique<input required minLength={3} maxLength={20} pattern="[A-Za-z0-9_]{3,20}" value={username} onChange={(event) => setUsername(event.target.value)} placeholder="ex. Jordan_Nexus" autoComplete="nickname" /></label>
          <p className="auth-note">3 à 20 caractères. Lettres, chiffres et tiret bas. Le pseudo devient définitif après validation.</p>
          <button className="auth-submit" type="submit" disabled={busy}>{busy ? "Enregistrement…" : "Terminer mon profil"}</button>
          {error ? <p className="auth-error" role="alert">{error}</p> : null}
        </form>
      </section>
    </main>
  );
}