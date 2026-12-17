import type { Metadata } from "next";
import AuthForm from "@/components/auth-form";

export const metadata: Metadata = { title: "Connexion et inscription", robots: { index: false, follow: false } };

type SearchParams = Promise<{ mode?: string; error?: string }>;

export default async function AuthPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const initialMode = params.mode === "login" ? "login" : "signup";
  return <AuthForm initialMode={initialMode} initialError={params.error ?? ""} />;
}