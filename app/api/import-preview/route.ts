import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/api-security";

function parseCsv(text: string) {
  const [headerLine = "", ...lines] = text.split(/\r?\n/).filter(Boolean);
  const separator = headerLine.includes(";") ? ";" : ",";
  const headers = headerLine.split(separator).map((item) => item.trim().slice(0, 100)).slice(0, 60);
  const rows = lines.slice(0, 100).map((line, index) => {
    const cells = line.split(separator).map((item) => item.trim().slice(0, 1000));
    const row: Record<string, string> = { _row: String(index + 1) };
    headers.forEach((header, i) => { row[header || `Spalte ${i + 1}`] = cells[i] || ""; });
    return row;
  });
  const errors = rows.flatMap((row) => Object.values(row).some((value) => value.toLowerCase().includes("fehler")) ? [{ row: row._row, message: "Beispiel-Fehler erkannt: Wert enthält 'Fehler'." }] : []);
  return { headers, rows, errors, truncated: lines.length > 100 };
}

export async function POST(request: Request) {
  const auth = await requireApiRole(["service_admin", "platform_admin"]);
  if (!auth.ok) return auth.response;
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ ok: false, message: "Keine CSV-Datei übergeben." }, { status: 400 });
  if (file.size > 2 * 1024 * 1024) return NextResponse.json({ ok: false, message: "CSV-Vorschau ist auf 2 MB begrenzt." }, { status: 413 });
  if (!/\.(csv|txt)$/i.test(file.name)) return NextResponse.json({ ok: false, message: "Nur CSV- oder TXT-Dateien sind für die Vorschau erlaubt." }, { status: 415 });
  const text = await file.text();
  if (text.includes("\u0000")) return NextResponse.json({ ok: false, message: "Binärdatei wurde als CSV erkannt." }, { status: 415 });
  return NextResponse.json({ ok: true, fileName: file.name.slice(0, 160), organizationId: auth.session.organizationId, ...parseCsv(text) });
}
