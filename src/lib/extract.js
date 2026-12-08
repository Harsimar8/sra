// Pull plain text out of an uploaded resume (PDF, DOCX, TXT/MD) in the browser.
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

export const ACCEPT =
  ".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain";

export function isSupported(file) {
  return /\.(pdf|docx|txt|md)$/i.test(file?.name || "");
}

async function pdfText(buffer) {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  const doc = await pdfjs.getDocument({ data: new Uint8Array(buffer) }).promise;
  const pages = [];
  for (let n = 1; n <= doc.numPages; n += 1) {
    const page = await doc.getPage(n);
    const content = await page.getTextContent();
    // Rebuild lines using the y position of each text run.
    let lastY = null;
    let line = "";
    const lines = [];
    for (const item of content.items) {
      if (!("str" in item)) continue;
      const y = Math.round(item.transform[5]);
      if (lastY !== null && Math.abs(y - lastY) > 2) {
        lines.push(line.trim());
        line = "";
      }
      line += item.str + (item.hasEOL ? "\n" : "");
      lastY = y;
    }
    if (line.trim()) lines.push(line.trim());
    pages.push(lines.join("\n"));
  }
  return pages.join("\n\n");
}

async function docxText(buffer) {
  const mammoth = (await import("mammoth/mammoth.browser.min.js")).default;
  const result = await mammoth.extractRawText({ arrayBuffer: buffer });
  return result.value;
}

export async function extractText(file) {
  if (!isSupported(file)) throw new Error("Use a PDF, DOCX, or TXT resume.");
  const name = file.name.toLowerCase();
  let text;
  if (name.endsWith(".pdf")) text = await pdfText(await file.arrayBuffer());
  else if (name.endsWith(".docx")) text = await docxText(await file.arrayBuffer());
  else text = await file.text();

  text = text
    .replace(/\r/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  if (text.length < 30) {
    throw new Error("Could not read text from this file. If it is a scanned image, export it as a text PDF or DOCX.");
  }
  return text;
}
