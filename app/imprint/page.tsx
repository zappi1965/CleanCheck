import Link from "next/link";
import { Card, PageHeader } from "@/components/ui";
export default function ImprintPage() { return <main className="min-h-screen soft-gradient px-4 py-10"><div className="mx-auto max-w-4xl"><Link href="/" className="text-sm font-bold text-sky-600">← Zurück</Link><PageHeader title="Impressum" subtitle="Platzhalter für Betreiberangaben." /><Card><p className="text-slate-600">Bitte vor Livegang mit vollständigen Betreiber-, Kontakt- und rechtlichen Angaben ersetzen.</p></Card></div></main>; }
