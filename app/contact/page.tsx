import Link from "next/link";
import { LeadForm } from "@/components/lead-form";
import { Card, PageHeader } from "@/components/ui";
export default function ContactPage() { return <main className="min-h-screen soft-gradient px-4 py-10"><div className="mx-auto max-w-4xl"><Link href="/" className="text-sm font-bold text-sky-600">← Zur Landingpage</Link><PageHeader title="Demo-/Kontaktanfrage" subtitle="Dieses Formular speichert Leads im lokalen Demo-CRM und ist für Server Actions/API-Routen vorbereitet." /><Card><LeadForm /></Card></div></main>; }
