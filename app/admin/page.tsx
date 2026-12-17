import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Administration", robots: { index: false, follow: false } };

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth?mode=login");

  const { data: staff, error: roleError } = await supabase.rpc("is_staff");
  if (roleError || !staff) redirect("/app");

  const [contents, drafts, pendingPosts, openReports, deletionRequests] = await Promise.all([
    supabase.from("contents").select("id", { count: "exact", head: true }),
    supabase.from("contents").select("id", { count: "exact", head: true }).in("status", ["draft", "review"]),
    supabase.from("community_posts").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("moderation_reports").select("id", { count: "exact", head: true }).in("status", ["open", "reviewing"]),
    supabase.from("account_deletion_requests").select("id", { count: "exact", head: true }).in("status", ["requested", "in_review"])
  ]);

  const stats = [
    { label: "Contenus", value: contents.count ?? 0 },
    { label: "Brouillons / révisions", value: drafts.count ?? 0 },
    { label: "Publications à modérer", value: pendingPosts.count ?? 0 },
    { label: "Signalements ouverts", value: openReports.count ?? 0 },
    { label: "Demandes de suppression", value: deletionRequests.count ?? 0 }
  ];

  return (
    <main className="container page-shell">
      <div className="page-intro"><div className="eyebrow">ESPACE ÉQUIPE</div><h1 className="page-title">Administration UPVERSE</h1><p className="muted">Vue d'ensemble des éléments éditoriaux, de modération et des demandes utilisateurs.</p></div>
      <div className="stat-grid">{stats.map((stat) => <div className="stat-card" key={stat.label}><strong>{stat.value}</strong><span>{stat.label}</span></div>)}</div>
      <p className="auth-note">Les actions d'administration seront activées après validation des workflows et des permissions. L'accès est protégé par la fonction Supabase is_staff().</p>
    </main>
  );
}