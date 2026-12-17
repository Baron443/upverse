import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import CompleteProfileForm from "@/components/complete-profile-form";

export const metadata = { title: "Finaliser mon profil", robots: { index: false, follow: false } };

type SearchParams = Promise<{ next?: string }>;

function safeNext(value?: string) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/app";
}

export default async function CompleteProfilePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const nextPath = safeNext(params.next);
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth?mode=signup");

  const { data: profile, error } = await supabase.from("profiles")
    .select("username,display_name,avatar_url").eq("id", user.id).maybeSingle();
  if (error) throw new Error("Impossible de charger le profil.");
  if (profile?.username) redirect(nextPath);

  const metadata = (user.user_metadata ?? {}) as Record<string, unknown>;
  const initialName = profile?.display_name || (typeof metadata.full_name === "string" ? metadata.full_name : typeof metadata.name === "string" ? metadata.name : "");
  const initialAvatar = profile?.avatar_url || (typeof metadata.picture === "string" ? metadata.picture : typeof metadata.avatar_url === "string" ? metadata.avatar_url : "");

  return <CompleteProfileForm initialName={initialName} initialAvatar={initialAvatar} nextPath={nextPath} />;
}