import type { Metadata, Viewport } from "next";
import "./globals.css";
import { GlobalActionFeedback } from "@/components/action-feedback";
import { AnalyticsProvider } from "@/components/analytics-provider";

export const metadata: Metadata = {
  title: "CleanCheck – Digitaler Nachweis für Objektservice",
  description: "SaaS-MVP für QR-Check-ins, Checklisten, Fotodokumentation, Mängel und Kundenberichte in Reinigung, Hausmeisterdienst und Facility Service.",
  manifest: "/manifest.webmanifest"
};

export const viewport: Viewport = {
  themeColor: "#0284c7"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body><AnalyticsProvider />{children}<GlobalActionFeedback /><script dangerouslySetInnerHTML={{ __html: `if (typeof navigator !== "undefined" && "serviceWorker" in navigator) { window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => undefined)); }` }} /></body>
    </html>
  );
}
