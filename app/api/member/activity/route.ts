import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  if (!body || typeof body.sessionKey !== "string" || typeof body.routePath !== "string") {
    return NextResponse.json({ error: "invalid_payload" }, { status: 400 });
  }

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.sessionKey)) {
    return NextResponse.json({ error: "invalid_session_key" }, { status: 400 });
  }

  const sessionKey = body.sessionKey;
  const routePath = body.routePath.slice(0, 500);
  const categorySlug = typeof body.categorySlug === "string" ? body.categorySlug.slice(0, 100) : null;
  const contentSlug = typeof body.contentSlug === "string" ? body.contentSlug.slice(0, 160) : null;

  const { data: existing, error: readError } = await supabase
    .from("member_activity_sessions")
    .select("id,last_heartbeat_at,seconds_spent")
    .eq("user_id", user.id)
    .eq("session_key", sessionKey)
    .maybeSingle();

  if (readError) return NextResponse.json({ error: "activity_read_failed" }, { status: 500 });

  if (!existing) {
    const { error } = await supabase.from("member_activity_sessions").insert({
      user_id: user.id,
      session_key: sessionKey,
      route_path: routePath,
      category_slug: categorySlug,
      content_slug: contentSlug
    });
    if (error) return NextResponse.json({ error: "activity_write_failed" }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  const previous = new Date(existing.last_heartbeat_at).getTime();
  const elapsed = Math.max(0, Math.min(60, Math.floor((Date.now() - previous) / 1000)));
  const { error } = await supabase.from("member_activity_sessions").update({
    last_heartbeat_at: new Date().toISOString(),
    seconds_spent: Math.min(14400, existing.seconds_spent + elapsed),
    route_path: routePath,
    category_slug: categorySlug,
    content_slug: contentSlug
  }).eq("id", existing.id).eq("user_id", user.id);

  if (error) return NextResponse.json({ error: "activity_write_failed" }, { status: 500 });
  return NextResponse.json({ ok: true });
}
