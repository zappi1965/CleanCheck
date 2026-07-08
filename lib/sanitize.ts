export function stripHtml(input: string) {
  return input.replace(/<[^>]*>/g, "").replace(/[\u0000-\u001F\u007F]/g, "").trim();
}

export function safeFilename(name: string) {
  return name.replace(/[^a-z0-9_.-]/gi, "_").slice(0, 120) || "file.bin";
}

export function clampText(input: unknown, max = 1000) {
  return stripHtml(String(input || "")).slice(0, max);
}
