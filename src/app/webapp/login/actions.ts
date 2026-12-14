"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { IS_DEMO } from "@/lib/config";
import { DEMO_COOKIE } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { ok?: boolean; error?: string; email?: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function inviaLink(_prev: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return { error: "Controlla l'indirizzo email.", email };

  if (IS_DEMO) {
    (await cookies()).set(DEMO_COOKIE, email, { httpOnly: true, sameSite: "lax", path: "/" });
    redirect("/webapp");
  }

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? (host?.startsWith("localhost") ? "http" : "https");
  const sb = await createClient();
  const { error } = await sb.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${proto}://${host}/webapp/auth/confirm` },
  });
  if (error) {
    const msg = /rate|limit/i.test(error.message)
      ? "Troppe richieste in poco tempo: riprova tra qualche minuto."
      : "Non è stato possibile inviare il link. Riprova tra poco.";
    return { error: msg, email };
  }
  return { ok: true, email };
}
