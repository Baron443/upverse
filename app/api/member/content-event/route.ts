import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const allowed = ["impression", "open", "save", "dismiss", "share", "complete"];
  if (!body || !allowed.includes(body.event_type) || typeof body.content_id !== "string") {
    return NextResponse.json({ error: "invalid_payload" }, { status: 400 });
  }

  const { error } = await supabase.from("member_content_events").insert({
    user_id: user.id,
    content_id: body.content_id,
    category_slug: typeof body.category_slug === "string" ? body.category_slug.slice(0, 80) : null,
    event_type: body.event_type
  });
  if (error) return NextResponse.json({ error: "event_write_failed" }, { status: 500 });
  if (body.event_type === "save") {
    const { error: favoriteError } = await supabase.from("favorites").upsert(
      { user_id: user.id, content_id: body.content_id },
      { onConflict: "user_id,content_id", ignoreDuplicates: true }
    );
    if (favoriteError) return NextResponse.json({ error: "favorite_write_failed" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
