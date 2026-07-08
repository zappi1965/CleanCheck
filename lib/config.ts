export const appConfig = {
  productName: process.env.NEXT_PUBLIC_APP_NAME || "CleanCheck",
  alternateName: "ObjektCheck",
  tagline: "Proof of Service für Reinigung, Hausmeisterdienst und Objektbetreuung",
  brandCheckNotice: "CleanCheck und ObjektCheck sind Arbeitstitel. Vor Livegang ist eine Markenprüfung erforderlich.",
  colors: {
    primary: "#0ea5e9",
    success: "#14b8a6",
    warning: "#f59e0b",
    danger: "#ef4444"
  },
  pricing: [
    {
      name: "Starter",
      price: "99 €",
      note: "Für kleine Teams",
      features: ["bis 5 Objekte", "QR-Check-in", "digitale Checklisten", "Fotodokumentation", "PDF-Berichte", "E-Mail-Benachrichtigungen"]
    },
    {
      name: "Pro",
      price: "249 €",
      note: "Für wachsende Reinigungsfirmen",
      featured: true,
      features: ["bis 25 Objekte", "Kunden-Dashboard", "Mängelmanagement", "Vorher-/Nachher-Fotos", "Monatsberichte", "KI-Zusammenfassungen"]
    },
    {
      name: "Premium",
      price: "ab 499 €",
      note: "Für größere Dienstleister und Hausverwaltungen",
      features: ["hohe Objektanzahl", "mehrere Auftraggeber", "erweiterte Rollen", "White-Label-Berichte", "KI-Analysen", "Prioritäts-Support"]
    }
  ]
};

export const featureFlags = {
  demoMode: process.env.NEXT_PUBLIC_DEMO_MODE !== "false",
  qrCamera: true,
  emailNotifications: true,
  pushNotificationsPrepared: true,
  whatsappSmsPrepared: true,
  aiAssistantsPrepared: true,
  offlineQueuePrepared: true
};
