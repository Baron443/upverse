import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

function getProviderName(metadata: Record<string, unknown>) {
  const candidates = [metadata.full_name, metadata.name, metadata.given_name];
  return candidates.find((value) => typeof value === "string" && value.trim()) as string | undefined;
}

function getProviderAvatar(metadata: Record<string, unknown>) {
  const picture = metadata.picture;
  if (typeof picture === "string") return picture;
  if (picture && typeof picture === "object" && "data" in picture) {
    const nested = (picture as { data?: { url?: unknown } }).data?.url;
    if (typeof nested === "string") return nested;
  }
  const avatar = metadata.avatar_url;
  return typeof avatar === "string" ? avatar : undefined;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const origin = url.origin;

  if (!code) return NextResponse.redirect(new URL("/auth?error=oauth", origin));

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(new URL("/auth?error=oauth", origin));

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL("/auth?error=oauth", origin));

  const { data: profile } = await supabase.from("profiles")
    .select("username,display_name,avatar_url")
    .eq("id", user.id)
    .maybeSingle();

  const metadata = (user.user_metadata || {}) as Record<string, unknown>;
  const displayName = getProviderName(metadata);
  const avatarUrl = getProviderAvatar(metadata);
  const updates: Record<string, string> = {};

  if (!profile?.display_name && displayName) updates.display_name = displayName;
  if (!profile?.avatar_url && avatarUrl) updates.avatar_url = avatarUrl;

  if (Object.keys(updates).length) {
    await supabase.from("profiles").update(updates).eq("id", user.id);
  }

  return NextResponse.redirect(new URL(profile?.username ? "/app" : "/auth/complete-profile", origin));
}