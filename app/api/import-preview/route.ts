import { NextResponse } from "next/server";

function parseCsv(text: string) {
  const [headerLine = "", ...lines] = text.split(/\r?\n/).filter(Boolean);
  const headers = headerLine.split(/[;,]/).map((item) => item.trim());
  const rows = lines.slice(0, 25).map((line, index) => {
    const cells = line.split(/[;,]/).map((item) => item.trim());
    const row: Record<string, string> = { _row: String(index + 1) };
    headers.forEach((header, i) => { row[header || `Spalte ${i + 1}`] = cells[i] || ""; });
    return row;
  });
  const errors = rows.flatMap((row) => Object.values(row).some((value) => value.toLowerCase().includes("fehler")) ? [{ row: row._row, message: "Beispiel-Fehler erkannt: Wert enthält 'Fehler'." }] : []);
  return { headers, rows, errors };
}

export async function POST(request: Request) {
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ ok: false, message: "Keine CSV-Datei übergeben." }, { status: 400 });
  const text = await file.text();
  return NextResponse.json({ ok: true, fileName: file.name, ...parseCsv(text) });
}
