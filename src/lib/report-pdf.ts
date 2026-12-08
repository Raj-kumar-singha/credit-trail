export function makeTextPdf(lines: string[]): Uint8Array {
  const safe = lines.map(line => line.replace(/[^\x20-\x7e]/g, "?").replace(/[()\\]/g, "\\$&").slice(0, 180));
  const chunks = Array.from({length: Math.max(1, Math.ceil(safe.length / 12))}, (_, index) => safe.slice(index * 12, index * 12 + 12));
  const objects = ["<< /Type /Catalog /Pages 2 0 R >>", "", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"];
  const contentIds: number[] = [], pageIds: number[] = [];
  chunks.forEach(() => { contentIds.push(objects.length + 1); objects.push(""); pageIds.push(objects.length + 1); objects.push(""); });
  objects[1] = `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;
  chunks.forEach((chunk, index) => { const commands = ["BT", "/F1 9 Tf", "40 760 Td", ...chunk.flatMap((line, lineIndex) => [`(${line}) Tj`, ...(lineIndex < chunk.length - 1 ? ["0 -13 Td"] : [])]), "ET"].join("\n"); objects[contentIds[index] - 1] = `<< /Length ${commands.length} >>\nstream\n${commands}\nendstream`; objects[pageIds[index] - 1] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentIds[index]} 0 R >>`; });
  let body = "%PDF-1.4\n"; const offsets = [0];
  objects.forEach((object, index) => { offsets.push(body.length); body += `${index + 1} 0 obj\n${object}\nendobj\n`; });
  const xref = body.length; body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.slice(1).map(offset => `${String(offset).padStart(10, "0")} 00000 n `).join("\n")}\ntrailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new TextEncoder().encode(body);
}
