import { parseChecks } from "../data";
import { useStore } from "../state";

export default function Parse() {
  const { notify } = useStore();
  return (
    <div className="split">
      <section className="panel">
        <p className="kicker">FR-06 · pdfminer</p>
        <h2>Read the PDF the way a screener would</h2>
        <p className="quiet">
          Export writes a text-based PDF. This check opens that file again and reports whether the
          words, the order, the contact line, and the headings survived.
        </p>
        <ul className="checks">
          {parseChecks.map((item) => (
            <li key={item.label} className={item.state}>
              <div>
                <strong>{item.label}</strong>
                <p>{item.detail}</p>
              </div>
              <em>{item.state === "pass" ? "Pass" : "Look"}</em>
            </li>
          ))}
        </ul>
        <button className="btn solid" type="button" onClick={() => notify("Parse check refreshed.")}>
          Run check again
        </button>
      </section>
      <aside className="panel extract">
        <p className="kicker">Extracted text</p>
        <h2>Reading order</h2>
        <pre>{`ANANYA SHARMA
Software Engineer
ananya.sharma@email.com · +91 98765 43210
Chandigarh, India

SUMMARY
Software engineer who ships reliable web products...

EXPERIENCE
Software Engineering Intern — Northwind Labs
Jun 2025 – Aug 2025

PROJECTS
Smart Resume Analyzer — Next.js, FastAPI, SQLite

SKILLS
React, TypeScript, Next.js, Python, FastAPI, SQL

EDUCATION
B.E. Computer Science and Engineering
Chitkara University, Punjab`}</pre>
      </aside>
    </div>
  );
}
