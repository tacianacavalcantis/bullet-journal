"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type OAuthProvider = "google" | "github";

function getRequestOrigin(requestHeaders: Headers) {
  const origin = requestHeaders.get("origin");
  if (origin) return origin;

  const host =
    requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  if (host) {
    const isLocalhost = host.startsWith("localhost");
    const proto =
      requestHeaders.get("x-forwarded-proto") ??
      (isLocalhost ? "http" : "https");
    return `${proto}://${host}`;
  }

  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

export async function signInWithOAuth(provider: OAuthProvider) {
  const supabase = await createClient();
  const requestHeaders = await headers();
  const origin = getRequestOrigin(requestHeaders);

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${origin}/auth/callback`,
      queryParams: provider === "google" ? { prompt: "select_account" } : undefined,
    },
  });

  if (error || !data.url) {
    redirect(`/login?error=${encodeURIComponent(error?.message ?? "oauth_error")}`);
  }

  redirect(data.url);
}
