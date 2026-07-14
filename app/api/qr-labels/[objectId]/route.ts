import { NextResponse } from "next/server";
import { serviceObjects } from "@/lib/demo-data";
import { createSimplePdf } from "@/lib/simple-pdf";
import { canAccessObjectId, requireApiPermission } from "@/lib/api-security";

export async function GET(request: Request, { params }: { params: Promise<{ objectId: string }> }) {
  const auth = await requireApiPermission("manage_objects");
  if (!auth.ok) return auth.response;
  const { objectId } = await params;
  const object = serviceObjects.find((item) => item.id === objectId);
  if (!object || !canAccessObjectId(auth.session, object.id)) return NextResponse.json({ ok: false, message: "Objekt nicht gefunden oder nicht zugänglich." }, { status: 404 });
  const origin = new URL(request.url).origin;
  const scanUrl = `${origin}/employee/scan?token=${encodeURIComponent(object.qrCodeToken)}`;
  const qrImageUrl = `${origin}/api/qr/${encodeURIComponent(object.id)}`;
  const lines = [
    "CleanCheck QR-Schild",
    "ObjektCheck",
    `Objekt: ${object.name}`,
    `Adresse: ${object.address}`,
    "",
    "Bitte vor Arbeitsbeginn den QR-Code scannen.",
    `QR-Grafik: ${qrImageUrl}`,
    `Fallback-Link: ${scanUrl}`,
    "",
    "Druckhinweis:",
    "QR-Grafik im Browser öffnen und zusammen mit diesem Schild drucken.",
    "Bei Verlust, Objektwechsel oder Sicherheitsverdacht den Objektcode erneuern.",
    "",
    "Datenschutzhinweis:",
    "GPS wird nur beim Check-in/Check-out erfasst. Keine Dauerüberwachung."
  ];
  const pdf = createSimplePdf(lines);
  return new NextResponse(pdf, { headers: { "content-type": "application/pdf", "content-disposition": `attachment; filename="qr-schild-${object.id}.pdf"`, "cache-control": "private, no-store", "x-content-type-options": "nosniff" } });
}
