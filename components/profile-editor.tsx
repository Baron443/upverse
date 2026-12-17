"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Profile = { display_name: string | null; avatar_url: string | null; preferred_language: string };

export default function ProfileEditor({ profile }: { profile: Profile }) {
  const [name, setName] = useState(profile.display_name ?? "");
  const [language, setLanguage] = useState(profile.preferred_language || "fr");
  const [avatar, setAvatar] = useState(profile.avatar_url ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  function chooseFile(next?: File) {
    if (!next) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(next.type)) { setError("Format accepté : JPG, PNG ou WebP."); return; }
    if (next.size > 2 * 1024 * 1024) { setError("La photo doit faire 2 Mo maximum."); return; }
    setFile(next);
    setAvatar(URL.createObjectURL(next));
    setError("");
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage(""); setError("");
    try {
      const supabase = createClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw new Error("Session expirée. Reconnecte-toi.");
      let avatarUrl: string | null = avatar || null;
      if (file) {
        const extension = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
        const path = user.id + "/avatar." + extension;
        const { error: uploadError } = await supabase.storage.from("avatars").upload(path, file, { upsert: true, contentType: file.type, cacheControl: "3600" });
        if (uploadError) throw uploadError;
        avatarUrl = supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl;
      }
      const { error: updateError } = await supabase.from("profiles").update({
        display_name: name.trim(),
        preferred_language: language,
        avatar_url: avatarUrl
      }).eq("id", user.id);
      if (updateError) throw updateError;
      setMessage("Profil mis à jour.");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Impossible de mettre à jour le profil.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="auth-fields card" onSubmit={save}>
      <div className="avatar-picker">
        <div className="avatar-preview" style={avatar ? { backgroundImage: 'url("' + avatar + '")', color: "transparent" } : undefined}>{avatar ? "" : "U"}</div>
        <div>
          <strong>Photo de profil</strong>
          <p className="auth-note">JPG, PNG ou WebP · 2 Mo maximum.</p>
          <div className="avatar-actions"><label>Prendre une photo<input hidden type="file" accept="image/*" capture="user" onChange={(event) => chooseFile(event.target.files?.[0])} /></label><label>Choisir une image<input hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => chooseFile(event.target.files?.[0])} /></label></div>
        </div>
      </div>
      <label>Nom affiché<input maxLength={60} value={name} onChange={(event) => setName(event.target.value)} /></label>
      <label>Langue préférée<select value={language} onChange={(event) => setLanguage(event.target.value)}><option value="fr">Français</option><option value="en">English</option></select></label>
      <p className="auth-note">Ton pseudo est définitif et ne peut pas être modifié depuis cette page.</p>
      <button className="auth-submit" disabled={busy} type="submit">{busy ? "Enregistrement…" : "Enregistrer les modifications"}</button>
      {message ? <p className="auth-success" role="status">{message}</p> : null}
      {error ? <p className="auth-error" role="alert">{error}</p> : null}
    </form>
  );
}