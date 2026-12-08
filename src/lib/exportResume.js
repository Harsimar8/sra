// Real resume / cover-letter export.
//   pdf  -> opens the browser's print dialog on a clean page; choose "Save as PDF".
//           The result is a text-based PDF (selectable, ATS-readable), not a picture.
//   doc  -> a Word document (.doc) that Word and Google Docs open normally.
//   txt  -> plain text.
import { templates } from "../data";

export const EXPORT_FORMATS = [
  { id: "pdf", label: "PDF", note: "Opens the print window. Choose “Save as PDF”. Text stays selectable." },
  { id: "doc", label: "Word", note: "Downloads a .doc file you can edit in Word or Google Docs." },
  { id: "txt", label: "Plain text", note: "Downloads a .txt file. Good for pasting into job-site forms." },
];

export const PAGE_SIZES = [
  { id: "A4", label: "A4", note: "210 × 297 mm. Standard in India and Europe." },
  { id: "Letter", label: "Letter", note: "8.5 × 11 in. Standard in the US and Canada." },
];

const esc = (s = "") => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function slug(s) {
  return (s || "resume").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "resume";
}

/* ---------- plain text ---------- */

function resumeText({ candidate, sections }) {
  const head = [candidate.name, candidate.headline, [candidate.email, candidate.phone].filter(Boolean).join(" · "), candidate.location, candidate.links]
    .filter(Boolean)
    .join("\n");
  const body = sections.map((s) => `${s.title.toUpperCase()}\n${s.body.trim()}`).join("\n\n");
  return `${head}\n\n${body}\n`;
}

function letterText({ candidate, job, cover }) {
  const head = [candidate.name, [candidate.email, candidate.phone].filter(Boolean).join(" · "), candidate.location].filter(Boolean).join("\n");
  return `${head}\n\n${job?.company || ""}\nRe: ${job?.role || ""}\n\n${cover}\n`;
}

/* ---------- html (used for PDF and Word) ---------- */

function styles(template, pageSize) {
  const accent = (templates.find((t) => t.id === template) || templates[0]).accent;
  const dense = template === "ledger";
  const bodyFont = template === "ledger" ? "Calibri, Arial, sans-serif" : "Georgia, 'Times New Roman', serif";
  const headFont = template === "grove" || template === "aurora" ? "Georgia, 'Times New Roman', serif" : "Calibri, Arial, sans-serif";
  return `
  @page { size: ${pageSize === "Letter" ? "8.5in 11in" : "A4"}; margin: ${dense ? "14mm" : "18mm"}; }
  * { box-sizing: border-box; }
  body { margin: 0; color: #1a2421; font-family: ${bodyFont}; font-size: ${dense ? "10pt" : "10.5pt"}; line-height: 1.4; ${template === "aurora" ? "background: #fff8f3;" : ""} }
  h1 { font-family: ${headFont}; font-size: ${dense ? "22pt" : "26pt"}; margin: 0 0 2pt; color: #12312e; ${template === "aurora" ? `border-bottom: 2.5pt solid ${accent}; padding-bottom: 4pt;` : ""} }
  .role { color: ${accent}; font-weight: bold; margin: 0 0 4pt; }
  .meta { color: #444; margin: 0 0 10pt; font-size: 9.5pt; }
  h2 { font-family: Calibri, Arial, sans-serif; font-size: 9.5pt; letter-spacing: 0.14em; text-transform: uppercase; color: ${accent}; border-bottom: 0.75pt solid ${accent}; margin: ${dense ? "9pt" : "13pt"} 0 4pt; padding-bottom: 2pt; }
  p { margin: 0 0 3pt; }
  .gap { height: 5pt; }
  .page { ${template === "ledger" ? `border-left: 5pt solid ${accent}; padding-left: 10pt;` : ""} }
  .letter-to { margin: 14pt 0; }
  `;
}

function resumeBody({ candidate, sections }) {
  const meta = [[candidate.email, candidate.phone].filter(Boolean).join(" · "), candidate.location, candidate.links].filter(Boolean);
  return `<div class="page">
<h1>${esc(candidate.name)}</h1>
${candidate.headline ? `<p class="role">${esc(candidate.headline)}</p>` : ""}
<p class="meta">${meta.map(esc).join("<br>")}</p>
${sections
  .map(
    (s) => `<h2>${esc(s.title)}</h2>
${s.body.split("\n").map((l) => (l.trim() ? `<p>${esc(l)}</p>` : `<div class="gap"></div>`)).join("\n")}`
  )
  .join("\n")}
</div>`;
}

function letterBody({ candidate, job, cover }) {
  return `<div class="page">
<h1>${esc(candidate.name)}</h1>
<p class="meta">${[[candidate.email, candidate.phone].filter(Boolean).join(" · "), candidate.location].filter(Boolean).map(esc).join("<br>")}</p>
<p class="letter-to">${esc(job?.company || "")}<br>Re: ${esc(job?.role || "")}</p>
${cover.split("\n").map((l) => (l.trim() ? `<p>${esc(l)}</p>` : `<div class="gap"></div>`)).join("\n")}
</div>`;
}

function htmlDoc(title, template, pageSize, body, forWord) {
  return `<html${forWord ? ' xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"' : ""}><head><meta charset="utf-8"><title>${esc(title)}</title><style>${styles(template, pageSize)}</style></head><body>${body}</body></html>`;
}

/* ---------- output ---------- */

function download(content, type, name) {
  const blob = new Blob([content], { type: `${type};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Print a finished page from a hidden frame, so there is no popup to be blocked.
function printHtml(html) {
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;";
  document.body.appendChild(frame);
  const cleanup = () => setTimeout(() => frame.remove(), 1500);
  frame.onload = () => {
    const win = frame.contentWindow;
    win.addEventListener("afterprint", cleanup);
    win.focus();
    win.print();
    setTimeout(cleanup, 60000); // in case afterprint never fires
  };
  frame.srcdoc = html;
}

function run(kind, format, data) {
  const { template, pageSize, candidate } = data;
  const isLetter = kind === "letter";
  const title = `${candidate.name || "Resume"} — ${isLetter ? "Cover letter" : "Resume"}`;
  const base = `${slug(candidate.name)}-${isLetter ? "cover-letter" : "resume"}`;
  const body = isLetter ? letterBody(data) : resumeBody(data);

  if (format === "txt") {
    download(isLetter ? letterText(data) : resumeText(data), "text/plain", `${base}.txt`);
  } else if (format === "doc") {
    download(htmlDoc(title, template, pageSize, body, true), "application/msword", `${base}.doc`);
  } else if (format === "pdf") {
    printHtml(htmlDoc(title, template, pageSize, body, false));
  } else {
    throw new Error(`Unknown export format: ${format}`);
  }
}

export const exportResume = (format, data) => run("resume", format, data);
export const exportCoverLetter = (format, data) => run("letter", format, data);
