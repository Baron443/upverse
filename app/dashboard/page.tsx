import { redirect } from "next/navigation";
import SiteHeader from "@/components/site-header";
import DashboardExperience from "@/components/dashboard-experience";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Mon évolution", robots: { index: false, follow: false } };

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth?mode=login");

  const sinceDate = new Date();
  sinceDate.setUTCDate(sinceDate.getUTCDate() - 30);
  const since = sinceDate.toISOString();
  const [preferenceResult, categoryResult, activityResult, quizResult, challengeResult, lessonResult, communityResult] = await Promise.all([
    supabase.from("member_preferences").select("dashboard_view,background_blur,interest_slugs").eq("user_id", user.id).maybeSingle(),
    supabase.from("categories").select("slug,name").order("name"),
    supabase.from("member_activity_sessions").select("category_slug,seconds_spent,started_at").eq("user_id", user.id).gte("started_at", since),
    supabase.from("quiz_attempts").select("id").eq("user_id", user.id),
    supabase.from("user_challenges").select("challenge_id,status").eq("user_id", user.id).eq("status", "completed"),
    supabase.from("lesson_progress").select("lesson_id").eq("user_id", user.id).not("completed_at", "is", null),
    supabase.from("community_posts").select("id").eq("author_id", user.id).eq("status", "published")
  ]);

  const categories = categoryResult.data || [];
  const categoryNames = new Map(categories.map(category => [category.slug, category.name]));
  const activity = activityResult.data || [];
  const grouped = new Map<string, number>();
  const daily = new Map<string, number>();
  const days = new Set<string>();
  for (const item of activity) {
    if (item.category_slug) grouped.set(item.category_slug, (grouped.get(item.category_slug) || 0) + item.seconds_spent);
    const day = new Date(item.started_at).toISOString().slice(0, 10);\n    days.add(day);\n    daily.set(day, (daily.get(day) || 0) + item.seconds_spent);
  }
  const categoryStats = [...grouped.entries()]
    .map(([slug, seconds]) => ({ slug, name: categoryNames.get(slug) || slug, minutes: Math.round(seconds / 60) }))
    .sort((a, b) => b.minutes - a.minutes);

  return <>
    <SiteHeader />
    <DashboardExperience
      initialMode={["classic", "ninja", "curve", "diagram"].includes(preferenceResult.data?.dashboard_view || "") ? preferenceResult.data!.dashboard_view as "classic" | "ninja" | "curve" | "diagram" : "classic"}
      initialBlur={preferenceResult.data?.background_blur ?? 18}
      initialInterests={preferenceResult.data?.interest_slugs ?? []}
      categories={categories}
      stats={{
        totalMinutes: Math.round(activity.reduce((sum, item) => sum + item.seconds_spent, 0) / 60),
        activeDays: days.size,
        quizzes: quizResult.data?.length ?? 0,
        challengesDone: challengeResult.data?.length ?? 0,
        lessonsDone: lessonResult.data?.length ?? 0,
        communityPosts: communityResult.data?.length ?? 0,
        categories: categoryStats
      }}
    />
    <footer><div className="wrap">OmniVerse — <a href="/app">Retour au fil d’actualité</a></div></footer>
  </>;
}
