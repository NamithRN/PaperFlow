export type Layout = "swiss" | "bold" | "gradient" | "editorial" | "mono" | "sidebar";

export interface StyleDef {
  id: string;
  name: string;
  tagline: string;
  layout: Layout;
  accent: string;
  accent2: string;
  ink: string;
  muted: string;
  paper: string;
  line: string;
  heading: string;
  body: string;
  hero: string;
  heroInk: string;
}

export type FieldType = "text" | "textarea" | "date" | "email";

export interface Field {
  key: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  hint?: string;
  half?: boolean;
  rows?: number;
}

export interface DocType {
  id: string;
  name: string;
  short: string;
  icon: string;
  desc: string;
  category: string;
  size: [number, number]; // px @96dpi
  fields: Field[];
  sample: Record<string, string>;
}

export interface Template {
  id: string;
  no: number;
  name: string;
  typeId: string;
  styleId: string;
}

export type Data = Record<string, string>;
