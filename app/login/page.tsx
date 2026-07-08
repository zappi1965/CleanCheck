
"use client";

import { useState } from "react";
import Link from "next/link";
import { demoUsers, roleHome } from "@/lib/auth";
import { appConfig } from "@/lib/config";
import { Badge, Card } from "@/components/ui";

const dummyCredentials = [
  { label: "Admin", email: "admin@cleancheck.demo", password: "demo1234", role: "SERVICE_ADMIN", target: "/admin" },
  { label: "Objektleiter", email: "team@cleancheck.demo", password: "demo1234", role: "TEAM_LEAD", target: "/admin/attention" },
  { label: "Mitarbeiter", email: "employee@cleancheck.demo", password: "demo1234", role: "EMPLOYEE", target: "/employee" },
  { label: "Auftraggeber", email: "customer@cleancheck.demo", password: "demo1234", role: "CUSTOMER", target: "/customer" },
  { label: "Hausverwaltung", email: "property@cleancheck.demo", password: "demo1234", role: "PROPERTY_MANAGER", target: "/customer" },
  { label: "Plattform", email: "platform@cleancheck.demo", password: "demo1234", role: "PLATFORM_ADMIN", target: "/platform" }
];

export default function LoginPage() {
  const [email, setEmail] = useState("admin@cleancheck.demo");
  const [password, setPassword] = useState("demo1234");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const user = demoUsers.find((item) => item.email === email) || demoUsers.find((item) => item.email === "admin@cleancheck.demo") || demoUsers[1];

  async function submit() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password, mode: "demo" })
      });
      const payload = await response.json();
      if (!response.ok || !payload.ok) throw new Error(payload.message || "Login fehlgeschlagen.");
      window.localStorage.setItem("cleancheck_current_user", JSON.stringify(payload.user));
      window.location.href = payload.redirectTo || roleHome[payload.user.role as keyof typeof roleHome] || "/admin";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login fehlgeschlagen.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen soft-gradient px-4 py-8 lg:py-12">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[.95fr_1.05fr]">
        <section className="flex flex-col justify-center">
          <Link href="/" className="mb-8 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-teal-500 font-black text-white shadow-lg shadow-sky-500/20">CC</div>
            <div>
              <p className="font-black text-slate-950">{appConfig.productName}</p>
              <p className="text-xs text-slate-500">Demo-Zugang · Supabase vorbereitet</p>
            </div>
          </Link>
          <Badge tone="info">Dummy-Zugänge für Rollen-Test</Badge>
          <h1 className="mt-5 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">Ein Login, klare Testdaten.</h1>
          <p className="mt-4 max-w-xl text-lg leading-8 text-slate-600">Keine Rollen-Auswahl im Login: Du gibst einfach eine der Dummy-E-Mail-Adressen ein. Der Server erkennt die Rolle und leitet in die passende Oberfläche weiter.</p>
          <div className="mt-8 rounded-[28px] border border-slate-200 bg-white/82 p-5 shadow-card backdrop-blur">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-black text-slate-950">Dummy-Einlogdaten</h2>
                <p className="mt-1 text-sm text-slate-500">Passwort für alle Demo-Zugänge: <strong>demo1234</strong></p>
              </div>
              <Badge tone="success">Demo</Badge>
            </div>
            <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200">
              <div className="grid grid-cols-[.75fr_1.45fr_.8fr] bg-slate-50 px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                <span>Rolle</span><span>E-Mail</span><span>Ziel</span>
              </div>
              {dummyCredentials.map((item) => (
                <div key={item.email} className="grid grid-cols-[.75fr_1.45fr_.8fr] border-t border-slate-100 px-4 py-3 text-sm">
                  <div><p className="font-bold text-slate-900">{item.label}</p><p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{item.role}</p></div>
                  <code className="self-center rounded-xl bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-700">{item.email}</code>
                  <span className="self-center text-xs font-semibold text-slate-500">{item.target}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <Card className="self-center overflow-hidden p-0">
          <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-sky-950 p-8 text-white">
            <Badge tone="success">Sicherer Pilotzugang</Badge>
            <h2 className="mt-4 text-3xl font-black">Einloggen</h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">E-Mail aus der Dummy-Liste eingeben, Passwort verwenden und Oberfläche öffnen.</p>
          </div>
          <div className="p-8">
            <label className="grid gap-2 text-sm font-semibold text-slate-700">E-Mail
              <input value={email} onChange={(e)=>setEmail(e.target.value)} type="email" autoComplete="email" className="rounded-2xl border border-slate-200 bg-white px-4 py-3" placeholder="admin@cleancheck.demo" />
            </label>
            <label className="mt-4 grid gap-2 text-sm font-semibold text-slate-700">Passwort
              <input value={password} onChange={(e)=>setPassword(e.target.value)} type="password" autoComplete="current-password" className="rounded-2xl border border-slate-200 bg-white px-4 py-3" placeholder="demo1234" />
            </label>
            {error && <div className="mt-4 rounded-2xl bg-rose-50 p-3 text-sm font-semibold text-rose-800">{error}</div>}
            <button onClick={submit} disabled={loading} className="mt-6 w-full rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-500 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-sky-500/20 transition hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-60">{loading ? "Prüfe Login …" : "Einloggen"}</button>
            <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600 ring-1 ring-slate-200/80">Erkannte Demo-Rolle: <strong>{user.role}</strong>. Weiterleitung: <strong>{roleHome[user.role]}</strong>. Im Produktivmodus ersetzt Supabase Auth diese Dummy-Zugänge vollständig.</div>
          </div>
        </Card>
      </div>
    </main>
  );
}
