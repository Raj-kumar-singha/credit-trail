const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
const LEFT = 42;
const TOP = 748;
const LINE_HEIGHT = 14;
const LINES_PER_PAGE = 50;
const MAX_CHARS = 92;

const escapePdf = (value: string) => value.replace(/[()\\]/g, "\\$&");
const specialCode = new Map([["₹", "01"], ["×", "02"], ["–", "03"], ["—", "04"]]);
const encodeLine = (line: string) => {
  const commands: string[] = [];
  let ascii = "";
  const flush = () => { if (ascii) { commands.push(`/F1 9 Tf (${escapePdf(ascii)}) Tj`); ascii = ""; } };
  for (const character of line) {
    const code = specialCode.get(character);
    if (code) { flush(); commands.push(`/F2 9 Tf <${code}> Tj`); } else ascii += character;
  }
  flush();
  return commands;
};
const wrap = (line: string) => {
  if (!line) return [""];
  const result: string[] = [];
  let rest = line;
  while (rest.length > MAX_CHARS) {
    let cut = rest.lastIndexOf(" ", MAX_CHARS);
    if (cut < Math.floor(MAX_CHARS * 0.6)) cut = MAX_CHARS;
    result.push(rest.slice(0, cut));
    rest = rest.slice(cut).trimStart();
  }
  result.push(rest);
  return result;
};

export function makeTextPdf(lines: string[]): Uint8Array {
  const wrapped = lines.flatMap(wrap);
  const pages = Array.from({ length: Math.max(1, Math.ceil(wrapped.length / LINES_PER_PAGE)) }, (_, index) => wrapped.slice(index * LINES_PER_PAGE, (index + 1) * LINES_PER_PAGE));
  const objects: string[] = ["<< /Type /Catalog /Pages 2 0 R >>", "", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"];
  const addObject = (value: string) => { objects.push(value); return objects.length; };
  const charProc = (path: string) => `<< /Length ${path.length} >>\nstream\n${path}\nendstream`;
  const rupee = addObject(charProc("0 0 m 500 0 l 500 700 l 0 700 l h f"));
  const multiply = addObject(charProc("100 350 m 250 500 l 400 350 l 250 200 l h f"));
  const enDash = addObject(charProc("0 260 m 500 260 l 500 360 l 0 360 l h f"));
  const emDash = addObject(charProc("0 240 m 700 240 l 700 380 l 0 380 l h f"));
  const cmap = addObject("<< /Length 176 >>\nstream\n/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def /CMapName /CreditTrailUnicode def /CMapType 2 def 1 begincodespacerange <01> <04> endcodespacerange 4 beginbfchar <01> <20B9> <02> <00D7> <03> <2013> <04> <2014> endbfchar endcmap CMapName currentdict /CMap defineresource pop end end\nendstream");
  const symbolFontId = addObject(`<< /Type /Font /Subtype /Type3 /Name /Symbols /FontBBox [0 0 700 700] /FontMatrix [0.001 0 0 0.001 0 0] /Encoding << /Type /Encoding /Differences [1 /s1 /s2 /s3 /s4] >> /FirstChar 1 /LastChar 4 /Widths [500 500 500 700] /CharProcs << /01 ${rupee} 0 R /02 ${multiply} 0 R /03 ${enDash} 0 R /04 ${emDash} 0 R >> /Resources << >> /ToUnicode ${cmap} 0 R >>`);
  const pageIds: number[] = [];
  pages.forEach((page, pageIndex) => {
    const commands = ["BT", "/F1 9 Tf", `${LEFT} ${TOP} Td`];
    page.forEach((line, index) => {
      commands.push(...encodeLine(line));
      if (index < page.length - 1) commands.push(`0 -${LINE_HEIGHT} Td`);
    });
    commands.push("ET", "BT", "/F1 8 Tf", "500 24 Td", `(${pageIndex + 1} / ${pages.length}) Tj`, "ET");
    const content = commands.join("\n");
    const contentId = addObject(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
    pageIds.push(addObject(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 3 0 R /F2 ${symbolFontId} 0 R >> >> /Contents ${contentId} 0 R >>`));
  });
  objects[1] = `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;
  let body = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => { offsets.push(body.length); body += `${index + 1} 0 obj\n${object}\nendobj\n`; });
  const xref = body.length;
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.slice(1).map(offset => `${String(offset).padStart(10, "0")} 00000 n `).join("\n")}\ntrailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new TextEncoder().encode(body);
}
