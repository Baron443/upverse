import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "invalid_payload" }, { status: 400 });

  const update: Record<string, unknown> = { user_id: user.id, updated_at: new Date().toISOString() };
  if (body.dashboard_view !== undefined) {
    if (!["classic", "ninja"].includes(body.dashboard_view)) return NextResponse.json({ error: "invalid_dashboard_view" }, { status: 400 });
    update.dashboard_view = body.dashboard_view;
  }
  if (body.background_blur !== undefined) {
    const value = Number(body.background_blur);
    if (!Number.isInteger(value) || value < 0 || value > 32) return NextResponse.json({ error: "invalid_blur" }, { status: 400 });
    update.background_blur = value;
  }
  if (body.theme_mode !== undefined) {
    if (!["light", "dark", "system"].includes(body.theme_mode)) return NextResponse.json({ error: "invalid_theme" }, { status: 400 });
    update.theme_mode = body.theme_mode;
  }
  if (body.interest_slugs !== undefined) {
    if (!Array.isArray(body.interest_slugs) || body.interest_slugs.length > 20 || body.interest_slugs.some((slug: unknown) => typeof slug !== "string" || slug.length > 80)) {
      return NextResponse.json({ error: "invalid_interests" }, { status: 400 });
    }
    update.interest_slugs = [...new Set(body.interest_slugs)];
  }

  const { error } = await supabase.from("member_preferences").upsert(update, { onConflict: "user_id" });
  if (error) return NextResponse.json({ error: "preference_write_failed" }, { status: 500 });
  return NextResponse.json({ ok: true });
}
