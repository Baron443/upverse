import Link from "next/link";
import { redirect } from "next/navigation";
import SiteHeader from "@/components/site-header";
import { createClient } from "@/lib/supabase/server";
import ProfileEditor from "./profile-editor";

export const metadata = { title: "Mon profil", robots: { index: false, follow: false } };

export default async function ProfilePage() {
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user)redirect("/auth?mode=login");
  const {data:profile}=await supabase.from("profiles").select("username,display_name,avatar_url,preferred_language").eq("id",user.id).maybeSingle();
  if(!profile?.username)redirect("/auth/complete-profile");
  return <><SiteHeader/><main className="wrap section"><div className="eyebrow">ESPACE PERSONNEL</div><h1 style={{fontFamily:"Space Grotesk",fontSize:"clamp(36px,5vw,54px)",margin:"8px 0 25px"}}>Mon profil.</h1><ProfileEditor profile={profile} email={user.email||""}/></main><footer><div className="wrap">OmniVerse — <Link href="/app">Retour au fil</Link></div></footer></>;
}