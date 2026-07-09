"use client";

import { useEffect, useState } from "react";

function labelFromButton(button: HTMLButtonElement) {
  const explicit = button.getAttribute("data-action-label") || button.getAttribute("aria-label") || button.getAttribute("title");
  const text = explicit || button.innerText || button.textContent || "Aktion";
  return text.replace(/\s+/g, " ").trim().slice(0, 90) || "Aktion";
}

export function GlobalActionFeedback() {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof window.setTimeout> | undefined;

    function onClick(event: MouseEvent) {
      const target = event.target as HTMLElement | null;
      const button = target?.closest("button") as HTMLButtonElement | null;
      if (!button || button.disabled || button.getAttribute("aria-disabled") === "true") return;
      if (button.dataset.noGlobalFeedback === "true") return;

      const label = labelFromButton(button);
      const isSubmit = (button.getAttribute("type") || "submit") === "submit" && Boolean(button.closest("form"));
      setMessage(isSubmit ? `${label}: Eingabe wird verarbeitet …` : `${label}: Aktion ausgeführt.`);
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => setMessage(null), 2600);
    }

    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  if (!message) return null;
  return (
    <div className="pointer-events-none fixed bottom-5 left-1/2 z-[9999] w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 rounded-2xl border border-slate-200 bg-white/95 px-4 py-3 text-center text-sm font-bold text-slate-700 shadow-2xl backdrop-blur">
      {message}
    </div>
  );
}
