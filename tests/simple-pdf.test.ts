import test from "node:test";
import assert from "node:assert/strict";
import { createSimplePdf } from "../lib/simple-pdf";

test("umlauts are encoded as WinAnsi bytes instead of UTF-8 sequences", () => {
  const pdf = createSimplePdf(["Bericht", "Objekt: Büro Müller GmbH", "Mängel: 2 · Prüfung läuft"]);
  const raw = pdf.toString("latin1");
  assert.match(raw, /\(Objekt: Büro Müller GmbH\)/);
  assert.match(raw, /\/Encoding \/WinAnsiEncoding/);
  assert.doesNotMatch(raw, /Ã¼|Ã¤|Ã¶/);
});

test("characters WinAnsi cannot represent fall back to a placeholder", () => {
  const raw = createSimplePdf(["Titel", "Skala: 你好 – € 12,50"]).toString("latin1");
  assert.match(raw, /Skala: \?\? \x96 \x80 12,50/);
});

test("declared stream length matches the actual latin1 stream bytes", () => {
  const raw = createSimplePdf(["Bericht", "Müllplatz kontrolliert (täglich)"]).toString("latin1");
  const match = raw.match(/\/Length (\d+) >> stream\n([\s\S]*?)\nendstream/);
  assert.ok(match);
  assert.equal(Number(match[1]), Buffer.byteLength(match[2], "latin1"));
});

test("parentheses and backslashes are escaped in text operators", () => {
  const raw = createSimplePdf(["Kopf", String.raw`Pfad (C:\temp)`]).toString("latin1");
  assert.match(raw, /\(Pfad \\\(C:\\\\temp\\\)\) Tj/);
});

test("xref offsets point at the object definitions", () => {
  const raw = createSimplePdf(["Nur eine Zeile"]).toString("latin1");
  const xref = raw.match(/xref\n0 \d+\n0000000000 65535 f \n((?:\d{10} 00000 n \n)+)/);
  assert.ok(xref);
  const offsets = xref[1].trim().split("\n").map((line) => Number(line.slice(0, 10)));
  offsets.forEach((offset, index) => {
    assert.equal(raw.slice(offset, offset + `${index + 1} 0 obj`.length), `${index + 1} 0 obj`);
  });
});
