import type { StyleDef } from "./types";
import { mix } from "./color";

const SANS = "'Inter', 'Helvetica Neue', Arial, sans-serif";

export const styles: StyleDef[] = [
  {
    id: "swiss",
    name: "Swiss",
    tagline: "Grid, rules & Helvetica discipline",
    layout: "swiss",
    accent: "#e11d48",
    accent2: "#e11d48",
    ink: "#111111",
    muted: "#6b6b6b",
    paper: "#ffffff",
    line: "#e4e4e4",
    heading: SANS,
    body: SANS,
    hero: "",
    heroInk: "#ffffff",
  },
  {
    id: "noir",
    name: "Noir",
    tagline: "High-contrast black with amber",
    layout: "bold",
    accent: "#f59e0b",
    accent2: "#f59e0b",
    ink: "#0b0b0f",
    muted: "#62626b",
    paper: "#ffffff",
    line: "#e6e6e9",
    heading: "'Space Grotesk', 'Inter', sans-serif",
    body: SANS,
    hero: "",
    heroInk: "#ffffff",
  },
  {
    id: "aurora",
    name: "Aurora",
    tagline: "Soft gradients, rounded & friendly",
    layout: "gradient",
    accent: "#6366f1",
    accent2: "#ec4899",
    ink: "#1e1b4b",
    muted: "#6b6a8a",
    paper: "#ffffff",
    line: "#e8e7f5",
    heading: "'DM Sans', 'Inter', sans-serif",
    body: "'DM Sans', 'Inter', sans-serif",
    hero: "",
    heroInk: "#ffffff",
  },
  {
    id: "editorial",
    name: "Editorial",
    tagline: "Serif magazine elegance",
    layout: "editorial",
    accent: "#9a3412",
    accent2: "#9a3412",
    ink: "#1c1917",
    muted: "#78716c",
    paper: "#fbf8f1",
    line: "#ded6c6",
    heading: "'Playfair Display', Georgia, serif",
    body: "'Lora', Georgia, serif",
    hero: "",
    heroInk: "#fbf8f1",
  },
  {
    id: "terminal",
    name: "Terminal",
    tagline: "Monospace, hacker-minimal",
    layout: "mono",
    accent: "#047857",
    accent2: "#047857",
    ink: "#0f172a",
    muted: "#64748b",
    paper: "#f7f7f2",
    line: "#d4d4cc",
    heading: "'JetBrains Mono', ui-monospace, Menlo, monospace",
    body: "'JetBrains Mono', ui-monospace, Menlo, monospace",
    hero: "",
    heroInk: "#a7f3d0",
  },
  {
    id: "meridian",
    name: "Meridian",
    tagline: "Calm teal sidebar structure",
    layout: "sidebar",
    accent: "#0f766e",
    accent2: "#14b8a6",
    ink: "#10231f",
    muted: "#5b716c",
    paper: "#ffffff",
    line: "#dbe7e4",
    heading: "'DM Sans', 'Inter', sans-serif",
    body: "'DM Sans', 'Inter', sans-serif",
    hero: "",
    heroInk: "#ffffff",
  },
];

export const swatches = ["#e11d48", "#f97316", "#f59e0b", "#16a34a", "#0f766e", "#0284c7", "#6366f1", "#9333ea", "#111111"];

/** Applies optional accent override and computes hero colours. */
export function resolveStyle(base: StyleDef, accent?: string | null): StyleDef {
  const s = { ...base };
  if (accent) {
    s.accent = accent;
    s.accent2 = base.layout === "gradient" ? mix(accent, "#ec4899", 0.55) : base.layout === "sidebar" ? mix(accent, "#ffffff", 0.35) : accent;
  }
  switch (s.layout) {
    case "gradient":
      s.hero = `linear-gradient(135deg, ${s.accent}, ${s.accent2})`;
      break;
    case "bold":
      s.hero = s.ink;
      break;
    case "mono":
      s.hero = "#0f172a";
      s.heroInk = mix(s.accent, "#ffffff", 0.75);
      break;
    case "editorial":
      s.hero = "#1c1917";
      break;
    default:
      s.hero = s.accent;
  }
  return s;
}

export const getStyle = (id: string) => styles.find((s) => s.id === id) ?? styles[0];
