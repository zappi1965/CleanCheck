// Zeichen außerhalb von Latin-1, die WinAnsiEncoding trotzdem abbilden kann.
const winAnsiExtras: Record<string, number> = {
  "€": 0x80, "‚": 0x82, "„": 0x84, "…": 0x85, "†": 0x86, "‡": 0x87,
  "‰": 0x89, "‹": 0x8b, "‘": 0x91, "’": 0x92, "“": 0x93, "”": 0x94,
  "•": 0x95, "–": 0x96, "—": 0x97, "™": 0x99, "›": 0x9b
};

function toWinAnsi(text: string) {
  let result = "";
  for (const character of text) {
    const code = character.codePointAt(0) || 0;
    if (code <= 0xff) result += character;
    else if (character in winAnsiExtras) result += String.fromCharCode(winAnsiExtras[character]);
    else result += "?";
  }
  return result;
}

function esc(text: string) {
  return toWinAnsi(text).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

export function createSimplePdf(lines: string[]) {
  const bodyLines = lines.slice(0, 38).map((line, index) => `BT /F1 ${index === 0 ? 18 : 11} Tf 50 ${790 - index * 18} Td (${esc(line)}) Tj ET`).join("\n");
  const objects = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj",
    "4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >> endobj",
    `5 0 obj << /Length ${Buffer.byteLength(bodyLines, "latin1")} >> stream\n${bodyLines}\nendstream endobj`
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (const object of objects) {
    offsets.push(Buffer.byteLength(pdf, "latin1"));
    pdf += `${object}\n`;
  }
  const xrefOffset = Buffer.byteLength(pdf, "latin1");
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return Buffer.from(pdf, "latin1");
}
