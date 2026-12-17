import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

function safeNext(value: string | null, origin: string) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return new URL("/app", origin);
  return new URL(value, origin);
}

function providerName(metadata: Record<string, unknown>) {
  const values = [metadata.full_name, metadata.name, metadata.given_name];
  return values.find((value): value is string => typeof value === "string" && value.trim().length > 0);
}

function providerAvatar(metadata: Record<string, unknown>) {
  if (typeof metadata.picture === "string") return metadata.picture;
  if (metadata.picture && typeof metadata.picture === "object" && "data" in metadata.picture) {
    const nested = (metadata.picture as { data?: { url?: unknown } }).data?.url;
    if (typeof nested === "string") return nested;
  }
  return typeof metadata.avatar_url === "string" ? metadata.avatar_url : undefined;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const supabase = await createClient();

  if (!code) return NextResponse.redirect(new URL("/auth?error=oauth", url.origin));

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(new URL("/auth?error=oauth", url.origin));

  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) return NextResponse.redirect(new URL("/auth?error=oauth", url.origin));

  const { data: profile, error: profileError } = await supabase.from("profiles")
    .select("username,display_name,avatar_url")
    .eq("id", user.id)
    .maybeSingle();
  if (profileError) return NextResponse.redirect(new URL("/auth?error=profile", url.origin));

  const metadata = (user.user_metadata ?? {}) as Record<string, unknown>;
  const updates: { display_name?: string; avatar_url?: string } = {};
  const name = providerName(metadata);
  const avatar = providerAvatar(metadata);

  if (!profile?.display_name && name) updates.display_name = name;
  if (!profile?.avatar_url && avatar) updates.avatar_url = avatar;

  if (Object.keys(updates).length > 0) {
    const { error: updateError } = await supabase.from("profiles").update(updates).eq("id", user.id);
    if (updateError) return NextResponse.redirect(new URL("/auth?error=profile", url.origin));
  }

  const destination = safeNext(url.searchParams.get("next"), url.origin);
  if (profile?.username) return NextResponse.redirect(destination);

  const completionUrl = new URL("/auth/complete-profile", url.origin);
  completionUrl.searchParams.set("next", destination.pathname + destination.search + destination.hash);
  return NextResponse.redirect(completionUrl);
}