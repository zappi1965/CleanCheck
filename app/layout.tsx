import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CleanCheck – Digitaler Nachweis für Objektservice",
  description: "SaaS-MVP für QR-Check-ins, Checklisten, Fotodokumentation, Mängel und Kundenberichte in Reinigung, Hausmeisterdienst und Facility Service."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
