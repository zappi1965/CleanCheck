import { NextResponse } from "next/server";
import { getQrPrintData } from "@/lib/value-features";
import { createSimplePdf } from "@/lib/simple-pdf";

export async function GET(_request: Request, { params }: { params: Promise<{ objectId: string }> }) {
  const { objectId } = await params;
  const data = getQrPrintData(objectId);
  const lines = [
    "CleanCheck / ObjektCheck QR-Schild",
    data.title,
    `Objekt: ${data.object.name}`,
    `Adresse: ${data.object.address}`,
    "",
    data.instruction,
    `QR-Link: ${data.scanUrl}`,
    `QR-Token: ${data.object.qrCodeToken}`,
    "",
    "Druckhinweis:",
    "Dieses Schild gut sichtbar am Objekt platzieren.",
    "Bei Objektwechsel oder Sicherheitsfall QR-Code erneuern.",
    "",
    "Datenschutzhinweis:",
    data.footer
  ];
  const pdf = createSimplePdf(lines);
  return new NextResponse(pdf, { headers: { "content-type": "application/pdf", "content-disposition": `attachment; filename="qr-schild-${data.object.id}.pdf"` } });
}
