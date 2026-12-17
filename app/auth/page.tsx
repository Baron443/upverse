import type { Metadata } from "next";
import AuthForm from "@/components/auth-form";

export const metadata: Metadata = { title: "Connexion et inscription", robots: { index: false, follow: false } };

type SearchParams = Promise<{ mode?: string; error?: string; next?: string }>;

function safeNext(value?: string) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/app";
}

export default async function AuthPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  return <AuthForm initialMode={params.mode === "login" ? "login" : "signup"} initialError={params.error ?? ""} nextPath={safeNext(params.next)} />;
}