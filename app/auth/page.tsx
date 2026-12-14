import type { Metadata } from "next";
import AuthForm from "./auth-form";

export const metadata: Metadata = {
  title: "Créer un compte ou se connecter",
  robots: { index: false, follow: false }
};

export default async function AuthPage({ searchParams }: { searchParams: Promise<{ mode?: string; error?: string }> }) {
  const params = await searchParams;
  return <AuthForm initialMode={params.mode === "login" ? "login" : "signup"} initialError={params.error || ""} />;
}