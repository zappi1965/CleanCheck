import { Suspense } from "react";
import { DashboardShell, adminNav } from "@/components/app-shell";
import { AdminSearchPage } from "@/components/qol-workflows";
function SearchFallback() { return <div className="rounded-3xl bg-white p-6 shadow-card">Suche wird geladen …</div>; }
export default async function Page({ searchParams }: { searchParams?: Promise<{ q?: string }> }) {
  const params = searchParams ? await searchParams : {};
  return <DashboardShell title="Globale Suche" subtitle="Alle operativen Daten schnell finden" nav={adminNav} active="/admin/search"><Suspense fallback={<SearchFallback />}><AdminSearchPage query={params.q || ""} /></Suspense></DashboardShell>;
}
