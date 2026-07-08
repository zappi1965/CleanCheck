import { Suspense } from "react";
import { QrScannerDemo } from "@/components/employee";

function QrScannerFallback() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center justify-center bg-slate-50 px-4 py-8">
      <div className="w-full rounded-[2rem] border border-slate-200 bg-white p-6 text-center shadow-card">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-sky-600">Objektstart</p>
        <h1 className="mt-3 text-2xl font-black text-slate-950">QR-Scanner wird geladen</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">Die mobile Scan-Ansicht wird vorbereitet.</p>
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<QrScannerFallback />}>
      <QrScannerDemo />
    </Suspense>
  );
}
