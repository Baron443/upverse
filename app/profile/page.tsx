import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ProfileEditor from "@/components/profile-editor";

export const metadata = { title: "Mon profil", robots: { index: false, follow: false } };

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth?mode=login");

  const { data: profile, error } = await supabase.from("profiles")
    .select("username,display_name,avatar_url,preferred_language")
    .eq("id", user.id).maybeSingle();
  if (error) throw new Error("Impossible de charger ton profil.");
  if (!profile?.username) redirect("/auth/complete-profile");

  return (
    <main className="container page-shell">
      <div className="page-intro"><div className="eyebrow">COMPTE PERSONNEL</div><h1 className="page-title">Mon profil</h1><p className="muted">Pseudo public : <strong>@{profile.username}</strong></p></div>
      <div style={{ maxWidth: 680 }}><ProfileEditor profile={profile} /></div>
    </main>
  );
}