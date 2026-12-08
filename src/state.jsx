import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  candidate,
  coverLetter,
  initialSections,
  queueSeed,
  tailored,
} from "./data";

const KEY = "sra-workspace-v1";
const Ctx = createContext(null);

const defaults = {
  candidate,
  sections: initialSections,
  resumes: tailored,
  template: "grove",
  pageSize: "A4", // A4 | Letter: default for every export
  exportFormat: "pdf", // pdf | doc | txt: what the Export buttons produce
  cover: coverLetter,
  queue: queueSeed,
  useAi: true, // false = always use the built-in generator
  provider: "gemini", // gemini | ollama | openai | anthropic | groq
  model: "", // empty = the recommended model for the provider
  apiKeys: {}, // { gemini: "...", openai: "..." } kept in this browser only
  aiVersion: 2, // bumped when the AI settings changed shape
  ollamaUrl: "http://localhost:11434",
  // The signed-in account, or null when nobody is signed in. The login feature calls signIn(user)
  // after a successful login; Settings reads it and offers Sign out.
  // user = { id, name, email, phone?, location?, headline?, links?, avatarUrl?, createdAt? }
  user: null,
  resumeText: "", // text extracted from the uploaded master resume
  resumeFile: "",
  interviewSet: null, // { questions, source, job, createdAt, engine }
  language: "English",
  level: "Fresher", // Student | Fresher | Experienced — shapes interview questions
  theme: "light", // light | dark | system
  accent: "teal", // teal | blue | copper | plum
  textSize: "normal", // small | normal | large
  activeJob: {
    role: "Frontend Engineer",
    company: "Razorpay",
    text: "We are hiring a Frontend Engineer who writes accessible React and TypeScript, cares about design systems, and ships tested interfaces. You will work on dashboards, performance, and public APIs.",
  },
};

export function StoreProvider({ children }) {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (!saved) return defaults;
      const data = JSON.parse(saved);
      const merged = { ...defaults, ...data };
      // Older saves defaulted to Ollama with model "llama3.1": move them to the new defaults.
      if (data.aiVersion !== 2) Object.assign(merged, { provider: "gemini", model: "", aiVersion: 2 });
      return merged;
    } catch {
      return defaults;
    }
  });
  const [toast, setToast] = useState("");

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  // Appearance: theme, accent colour and text size are applied to <html>.
  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () =>
      root.setAttribute("data-theme", state.theme === "system" ? (media.matches ? "dark" : "light") : state.theme);
    apply();
    root.setAttribute("data-accent", state.accent);
    root.setAttribute("data-size", state.textSize);
    if (state.theme !== "system") return undefined;
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [state.theme, state.accent, state.textSize]);

  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(() => setToast(""), 2400);
    return () => clearTimeout(id);
  }, [toast]);

  const api = useMemo(
    () => ({
      state,
      toast,
      notify: setToast,
      patch: (partial) => setState((s) => ({ ...s, ...partial })),
      // Replace everything with a backup file's contents (unknown keys are ignored).
      restore: (data) =>
        setState(() => {
          const next = Object.fromEntries(Object.keys(defaults).map((k) => [k, k in data ? data[k] : defaults[k]]));
          if (data.aiVersion !== 2) Object.assign(next, { provider: "gemini", model: "", aiVersion: 2 });
          return next;
        }),
      signIn: (user) => setState((s) => ({ ...s, user })),
      signOut: () => setState((s) => ({ ...s, user: null })),
      resetAll: () => {
        localStorage.removeItem(KEY);
        setState(defaults);
      },
      updateSection: (id, body) =>
        setState((s) => ({
          ...s,
          sections: s.sections.map((sec) => (sec.id === id ? { ...sec, body } : sec)),
        })),
      moveSection: (id, dir) =>
        setState((s) => {
          const i = s.sections.findIndex((sec) => sec.id === id);
          const j = i + dir;
          if (i < 0 || j < 0 || j >= s.sections.length) return s;
          const sections = [...s.sections];
          const [item] = sections.splice(i, 1);
          sections.splice(j, 0, item);
          return { ...s, sections };
        }),
      removeSection: (id) =>
        setState((s) => ({ ...s, sections: s.sections.filter((sec) => sec.id !== id) })),
      addSection: () =>
        setState((s) => ({
          ...s,
          sections: [
            ...s.sections,
            { id: `custom-${Date.now()}`, title: "New section", body: "Add facts from the master resume." },
          ],
        })),
      setQueueStatus: (id, status) =>
        setState((s) => ({
          ...s,
          queue: s.queue.map((job) => (job.id === id ? { ...job, status } : job)),
        })),
      addQueue: (job) => setState((s) => ({ ...s, queue: [job, ...s.queue] })),
    }),
    [state, toast]
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useStore() {
  return useContext(Ctx);
}
