import { NextResponse } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase-rest";

export async function POST(request: Request) {
  const { email, redirectTo } = await request.json().catch(() => ({}));
  const cfg = getSupabaseConfig();
  if (!cfg?.anonKey) return NextResponse.json({ ok: false, message: "Supabase Auth ist nicht konfiguriert." }, { status: 501 });
  const response = await fetch(`${cfg.url}/auth/v1/recover`, {
    method: "POST",
    headers: { apikey: cfg.anonKey, authorization: `Bearer ${cfg.anonKey}`, "content-type": "application/json" },
    body: JSON.stringify({ email, redirect_to: redirectTo || `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/login` })
  });
  if (!response.ok) return NextResponse.json({ ok: false, message: await response.text() }, { status: 400 });
  return NextResponse.json({ ok: true, message: "Passwort-Reset wurde über Supabase ausgelöst." });
}
