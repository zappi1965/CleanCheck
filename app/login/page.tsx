"use client";

import { useState } from "react";
import Link from "next/link";
import { demoUsers, roleHome } from "@/lib/auth";
import { appConfig } from "@/lib/config";
import { Badge, ButtonLink, Card } from "@/components/ui";

export default function LoginPage() {
  const [email, setEmail] = useState("admin@cleancheck.demo");
  const user = demoUsers.find((item) => item.email === email) || demoUsers[1];
  return (
    <main className="min-h-screen soft-gradient px-4 py-10">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[.9fr_1.1fr]">
        <div className="flex flex-col justify-center">
          <Link href="/" className="mb-8 flex items-center gap-3"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-teal-500 font-black text-white">CC</div><div><p className="font-black">{appConfig.productName}</p><p className="text-xs text-slate-500">Demo Login</p></div></Link>
          <Badge tone="info">Rollenbasierte Demo</Badge>
          <h1 className="mt-5 text-4xl font-black tracking-tight text-slate-950">Ein Login, getrennte Oberflächen.</h1>
          <p className="mt-4 text-lg leading-8 text-slate-600">Wähle eine Demo-Rolle. Im echten Betrieb wird hier Supabase Auth oder ein vergleichbarer Auth-Provider mit Mandanten- und Rollenprüfung angeschlossen.</p>
          <div className="mt-6 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
            {demoUsers.map((u)=><button key={u.email} onClick={()=>setEmail(u.email)} className={`rounded-2xl border p-4 text-left transition ${email===u.email ? "border-sky-300 bg-sky-50" : "border-slate-200 bg-white hover:bg-slate-50"}`}><p className="font-bold text-slate-900">{u.name}</p><p>{u.email}</p><p className="mt-1 text-xs uppercase tracking-wide text-slate-400">{u.role}</p></button>)}
          </div>
        </div>
        <Card className="self-center p-8">
          <h2 className="text-2xl font-black">Einloggen</h2>
          <p className="mt-2 text-sm text-slate-500">Demo-Passwort für alle Rollen: <strong>demo1234</strong></p>
          <label className="mt-6 grid gap-2 text-sm font-semibold text-slate-700">E-Mail<select value={email} onChange={(e)=>setEmail(e.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3">{demoUsers.map((u)=><option key={u.email} value={u.email}>{u.email}</option>)}</select></label>
          <label className="mt-4 grid gap-2 text-sm font-semibold text-slate-700">Passwort<input defaultValue="demo1234" type="password" className="rounded-2xl border border-slate-200 px-4 py-3" /></label>
          <ButtonLink href={roleHome[user.role]} className="mt-6 w-full">Als {user.name} öffnen</ButtonLink>
          <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">Route nach Login: <strong>{roleHome[user.role]}</strong>. Mitarbeiter sehen keine Kundenbewertungen.</div>
        </Card>
      </div>
    </main>
  );
}
