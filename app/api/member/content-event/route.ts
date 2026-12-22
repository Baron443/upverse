import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ALLOWED_EVENTS = new Set(["impression", "open", "save", "dismiss", "share", "complete"]);

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || !("content_id" in body) || typeof body.content_id !== "string" || !UUID_PATTERN.test(body.content_id) || !("event_type" in body) || typeof body.event_type !== "string" || !ALLOWED_EVENTS.has(body.event_type)) {
    return NextResponse.json({ error: "invalid_payload" }, { status: 400 });
  }

  const { data: content, error: contentError } = await supabase
    .from("contents")
    .select("id,categories(slug)")
    .eq("id", body.content_id)
    .eq("status", "published")
    .maybeSingle();

  if (contentError) return NextResponse.json({ error: "content_lookup_failed" }, { status: 500 });
  if (!content) return NextResponse.json({ error: "content_not_found" }, { status: 404 });

  const category = Array.isArray(content.categories) ? content.categories[0] : content.categories;
  const { error } = await supabase.from("member_content_events").insert({
    user_id: user.id,
    content_id: content.id,
    category_slug: category?.slug ?? null,
    event_type: body.event_type
  });
  if (error) return NextResponse.json({ error: "event_write_failed" }, { status: 500 });

  if (body.event_type === "save") {
    const { error: favoriteError } = await supabase.from("favorites").upsert(
      { user_id: user.id, content_id: content.id },
      { onConflict: "user_id,content_id", ignoreDuplicates: true }
    );
    if (favoriteError) return NextResponse.json({ error: "favorite_write_failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
