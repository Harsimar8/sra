import { NavLink, useLocation } from "react-router-dom";
import { useStore } from "../state";

const groups = [
  {
    label: "Workspace",
    items: [
      ["/dashboard", "Dashboard"],
      ["/master", "Master resume"],
      ["/builder", "Builder"],
      ["/templates", "Templates"],
    ],
  },
  {
    label: "Applications",
    items: [
      ["/tailor", "Tailor"],
      ["/queue", "Queue"],
      ["/cover", "Cover letter"],
      ["/interview", "Interview prep"],
    ],
  },
  {
    label: "Checks",
    items: [
      ["/ats", "ATS score"],
      ["/parse", "Parse check"],
      ["/settings", "Settings"],
    ],
  },
];

const titles = {
  "/dashboard": ["Overview", "Dashboard"],
  "/master": ["Source of facts", "Master resume"],
  "/builder": ["Edit and preview", "Resume builder"],
  "/templates": ["Export look", "Templates"],
  "/tailor": ["One job description", "Tailor"],
  "/queue": ["Several roles", "Tailoring queue"],
  "/cover": ["200–300 words", "Cover letter"],
  "/interview": ["From this resume", "Interview preparation"],
  "/ats": ["Out of 100", "ATS score"],
  "/parse": ["How a system reads it", "ATS parse check"],
  "/settings": ["Model and language", "Settings"],
};

export default function Shell({ children }) {
  const { pathname } = useLocation();
  const { state } = useStore();
  const [kicker, title] = titles[pathname] || ["Smart Resume Analyzer", "Workspace"];

  return (
    <div className="app">
      <aside className="rail">
        <NavLink to="/" className="brand">
          <span className="mark" aria-hidden="true" />
          <span>
            <strong>Smart Resume</strong>
            <em>Analyzer</em>
          </span>
        </NavLink>
        <p className="rail-note">Content stays inside the master resume. Scores are rules, not a hidden model.</p>
        {groups.map((group) => (
          <nav key={group.label}>
            <p>{group.label}</p>
            {group.items.map(([to, label]) => (
              <NavLink key={to} to={to} className={({ isActive }) => (isActive ? "active" : "")}>
                {label}
              </NavLink>
            ))}
          </nav>
        ))}
        <div className="rail-foot">
          <span className="dot" />
          {!state.useAi ? "Built-in generator" : state.provider === "ollama" ? "Local model (Ollama)" : "Cloud AI"} · {state.language}
        </div>
      </aside>
      <div className="main">
        <header className="top">
          <div>
            <p className="kicker">{kicker}</p>
            <h1>{title}</h1>
          </div>
          <div className="top-meta">
            <span>{state.activeJob.role}</span>
            <span className="sep">/</span>
            <span>{state.activeJob.company}</span>
          </div>
        </header>
        <div className="page">{children}</div>
      </div>
    </div>
  );
}
