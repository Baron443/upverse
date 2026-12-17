import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import CompleteProfileForm from "./profile-form";

export const metadata = { title: "Finaliser mon profil", robots: { index: false, follow: false } };

export default async function CompleteProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth?mode=signup");

  const { data: profile } = await supabase.from("profiles")
    .select("username,display_name,avatar_url").eq("id", user.id).maybeSingle();
  if (profile?.username) redirect("/app");

  const metadata = user.user_metadata || {};
  const name = profile?.display_name || metadata.full_name || metadata.name || "";
  const avatar = profile?.avatar_url || (typeof metadata.picture === "string" ? metadata.picture : "") || metadata.avatar_url || "";

  return <CompleteProfileForm initialName={typeof name === "string" ? name : ""} initialAvatar={typeof avatar === "string" ? avatar : ""} />;
}