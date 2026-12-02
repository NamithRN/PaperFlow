import type { CSSProperties, ReactNode } from "react";
import type { Data, StyleDef } from "../lib/types";
import { mix, rgba } from "../lib/color";
import { resolveStyle, getStyle } from "../lib/styles";

const PW = 794;
const PH = 1123;

/* ------------------------------------------------------------------ helpers */
const lines = (t = "") => t.split("\n").map((x) => x.trim()).filter(Boolean);
const rows = (t = "") => lines(t).map((l) => l.split("|").map((x) => x.trim()));
const num = (v = "") => {
  const n = parseFloat(String(v).replace(/[^0-9.\-]/g, ""));
  return isNaN(n) ? 0 : n;
};
const money = (c: string, n: number) =>
  `${c}${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const price = (p = "") => (/^[\d.]+$/.test(p) ? `$${p}` : p);

const tint = (s: StyleDef, t = 0.9) => mix(s.accent, s.paper, t);

function pageStyle(s: StyleDef, w = PW, h = PH): CSSProperties {
  return {
    width: w,
    minHeight: h,
    background: s.paper,
    color: s.ink,
    fontFamily: s.body,
    fontSize: 13.5,
    lineHeight: 1.55,
    position: "relative",
    boxSizing: "border-box",
    overflow: "hidden",
  };
}

/* ------------------------------------------------------------ building blocks */
function SH({ s, children, top = 26 }: { s: StyleDef; children: ReactNode; top?: number }) {
  const m = `${top}px 0 12px`;
  switch (s.layout) {
    case "swiss":
      return (
        <div style={{ display: "flex", alignItems: "center", gap: 12, margin: m }}>
          <span style={{ fontFamily: s.heading, fontSize: 11, fontWeight: 700, letterSpacing: "0.16em", textTransform: "uppercase", color: s.accent }}>{children}</span>
          <span style={{ flex: 1, height: 1, background: s.line }} />
        </div>
      );
    case "bold":
      return (
        <div style={{ margin: m }}>
          <span style={{ display: "inline-block", fontFamily: s.heading, background: s.ink, color: "#fff", padding: "4px 12px 4px 10px", borderLeft: `6px solid ${s.accent}`, fontSize: 11.5, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" }}>{children}</span>
        </div>
      );
    case "gradient":
      return (
        <div style={{ display: "flex", alignItems: "center", gap: 10, margin: m }}>
          <span style={{ width: 12, height: 12, borderRadius: 99, background: `linear-gradient(135deg, ${s.accent}, ${s.accent2})` }} />
          <span style={{ fontFamily: s.heading, fontSize: 16, fontWeight: 700, color: s.ink }}>{children}</span>
        </div>
      );
    case "editorial":
      return (
        <div style={{ textAlign: "center", margin: `${top + 4}px 0 14px`, fontFamily: s.heading, fontSize: 19, fontStyle: "italic", color: s.accent }}>
          <span style={{ color: s.line }}>—— </span>
          {children}
          <span style={{ color: s.line }}> ——</span>
        </div>
      );
    case "mono":
      return (
        <div style={{ margin: m, fontFamily: s.heading, fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: s.accent }}>
          ## {children}
        </div>
      );
    default:
      return (
        <div style={{ margin: m, fontFamily: s.heading, fontSize: 14, fontWeight: 700, color: s.accent, borderBottom: `2px solid ${s.accent}`, paddingBottom: 4 }}>{children}</div>
      );
  }
}

function Chip({ s, children }: { s: StyleDef; children: ReactNode }) {
  const radius = s.layout === "gradient" ? 99 : s.layout === "swiss" || s.layout === "sidebar" ? 5 : 0;
  return (
    <span
      style={{
        display: "inline-block",
        padding: "3px 11px",
        marginRight: 7,
        marginBottom: 7,
        fontSize: 12,
        fontWeight: 500,
        borderRadius: radius,
        background: s.layout === "mono" || s.layout === "editorial" ? "transparent" : tint(s, 0.88),
        border: `1px solid ${s.layout === "mono" || s.layout === "editorial" ? s.ink : tint(s, 0.7)}`,
        color: s.layout === "bold" ? s.ink : s.layout === "mono" || s.layout === "editorial" ? s.ink : s.accent,
      }}
    >
      {children}
    </span>
  );
}

function RichText({ s, text }: { s: StyleDef; text: string }) {
  const out: ReactNode[] = [];
  let bullets: string[] = [];
  const mark = s.layout === "mono" ? ">" : s.layout === "swiss" ? "—" : "•";
  const flush = (k: number) => {
    if (!bullets.length) return;
    out.push(
      <ul key={"u" + k} style={{ margin: "0 0 12px", padding: 0, listStyle: "none" }}>
        {bullets.map((b, i) => (
          <li key={i} style={{ display: "flex", gap: 10, marginBottom: 5 }}>
            <span style={{ color: s.accent, fontWeight: 700, width: 12, flexShrink: 0 }}>{mark}</span>
            <span>{b}</span>
          </li>
        ))}
      </ul>
    );
    bullets = [];
  };
  lines(text).forEach((l, i) => {
    if (l.startsWith("# ")) {
      flush(i);
      out.push(<SH key={i} s={s}>{l.slice(2)}</SH>);
    } else if (/^[-*•] /.test(l)) bullets.push(l.slice(2));
    else {
      flush(i);
      out.push(<p key={i} style={{ margin: "0 0 10px" }}>{l}</p>);
    }
  });
  flush(999);
  return <>{out}</>;
}

function thStyle(s: StyleDef): CSSProperties {
  const base: CSSProperties = { fontFamily: s.heading, fontSize: 10.5, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", padding: "9px 12px" };
  switch (s.layout) {
    case "swiss":
      return { ...base, borderBottom: `2px solid ${s.ink}` };
    case "bold":
      return { ...base, background: s.ink, color: "#fff" };
    case "gradient":
      return { ...base, background: tint(s, 0.9), color: s.accent, borderRadius: 10 };
    case "editorial":
      return { ...base, borderTop: `1px solid ${s.ink}`, borderBottom: `1px solid ${s.ink}`, fontStyle: "italic", textTransform: "none", letterSpacing: "0.04em", fontSize: 12 };
    case "mono":
      return { ...base, background: s.ink, color: s.paper };
    default:
      return { ...base, background: tint(s, 0.9), color: s.accent };
  }
}

function emphStyle(s: StyleDef): CSSProperties {
  switch (s.layout) {
    case "swiss":
      return { background: s.accent, color: "#fff" };
    case "bold":
      return { background: s.ink, color: "#fff" };
    case "gradient":
      return { background: s.hero, color: "#fff", borderRadius: 14 };
    case "editorial":
      return { color: s.accent, borderTop: `3px double ${s.ink}`, borderBottom: `3px double ${s.ink}` };
    case "mono":
      return { border: `2px solid ${s.ink}` };
    default:
      return { background: s.accent, color: "#fff" };
  }
}

/* -------------------------------------------------------------------- Shell */
interface ShellProps {
  s: StyleDef;
  kicker?: string;
  title: string;
  subtitle?: string;
  aside?: ReactNode;
  children: ReactNode;
}

function Shell({ s, kicker, title, subtitle, aside, children }: ShellProps) {
  const L = s.layout;
  const kickerBase: CSSProperties = { fontFamily: s.heading, fontSize: 11, fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase" };
  const asideBox: CSSProperties = { textAlign: "right", fontSize: 12, lineHeight: 1.6 };
  let header: ReactNode;
  let bodyPad = "30px 56px 56px";

  if (L === "swiss") {
    header = (
      <div style={{ padding: "56px 56px 0" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 20 }}>
          <div>
            {kicker && <div style={{ ...kickerBase, color: s.accent }}>{kicker}</div>}
            <h1 style={{ margin: "10px 0 0", fontFamily: s.heading, fontSize: 46, lineHeight: 1.02, letterSpacing: "-0.035em", fontWeight: 800 }}>{title}</h1>
            {subtitle && <div style={{ marginTop: 10, fontSize: 15, color: s.muted }}>{subtitle}</div>}
          </div>
          {aside && <div style={{ ...asideBox, color: s.muted }}>{aside}</div>}
        </div>
        <div style={{ height: 5, background: s.ink, marginTop: 28 }} />
      </div>
    );
  } else if (L === "bold") {
    header = (
      <div>
        <div style={{ background: s.ink, color: "#fff", padding: "52px 56px 40px", display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 20 }}>
          <div>
            {kicker && <div style={{ ...kickerBase, color: s.accent }}>{kicker}</div>}
            <h1 style={{ margin: "10px 0 0", fontFamily: s.heading, fontSize: 44, lineHeight: 1.04, letterSpacing: "-0.03em", fontWeight: 700 }}>{title}</h1>
            {subtitle && <div style={{ marginTop: 10, fontSize: 15, color: "#a1a1aa" }}>{subtitle}</div>}
          </div>
          {aside && <div style={{ ...asideBox, color: "#d4d4d8" }}>{aside}</div>}
        </div>
        <div style={{ height: 8, background: s.accent }} />
      </div>
    );
  } else if (L === "gradient") {
    header = (
      <div style={{ padding: 28 }}>
        <div style={{ position: "relative", overflow: "hidden", background: s.hero, color: "#fff", borderRadius: 28, padding: "40px 40px 38px", display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 20 }}>
          <div style={{ position: "absolute", right: -60, top: -80, width: 260, height: 260, borderRadius: 999, background: "rgba(255,255,255,0.14)" }} />
          <div style={{ position: "absolute", right: 120, bottom: -110, width: 190, height: 190, borderRadius: 999, background: "rgba(255,255,255,0.1)" }} />
          <div style={{ position: "relative" }}>
            {kicker && <span style={{ ...kickerBase, fontSize: 10.5, background: "rgba(255,255,255,0.22)", padding: "5px 12px", borderRadius: 99 }}>{kicker}</span>}
            <h1 style={{ margin: "16px 0 0", fontFamily: s.heading, fontSize: 42, lineHeight: 1.05, letterSpacing: "-0.03em", fontWeight: 700 }}>{title}</h1>
            {subtitle && <div style={{ marginTop: 8, fontSize: 15, opacity: 0.9 }}>{subtitle}</div>}
          </div>
          {aside && <div style={{ ...asideBox, position: "relative", opacity: 0.92 }}>{aside}</div>}
        </div>
      </div>
    );
    bodyPad = "8px 56px 56px";
  } else if (L === "editorial") {
    header = (
      <div style={{ padding: "48px 56px 0" }}>
        <div style={{ borderTop: `4px double ${s.ink}`, paddingTop: 22, textAlign: "center" }}>
          {kicker && <div style={{ ...kickerBase, color: s.accent, letterSpacing: "0.32em", fontFamily: s.body }}>{kicker}</div>}
          <h1 style={{ margin: "12px 0 0", fontFamily: s.heading, fontSize: 50, lineHeight: 1.05, fontWeight: 700, letterSpacing: "-0.01em" }}>{title}</h1>
          {subtitle && <div style={{ marginTop: 10, fontSize: 16, fontStyle: "italic", color: s.muted }}>{subtitle}</div>}
          {aside && <div style={{ marginTop: 12, fontSize: 12, color: s.muted, display: "flex", justifyContent: "center", gap: 14, flexWrap: "wrap" }}>{aside}</div>}
        </div>
        <div style={{ borderBottom: `1px solid ${s.ink}`, marginTop: 22 }} />
      </div>
    );
  } else if (L === "mono") {
    header = (
      <div style={{ margin: "36px 36px 0", border: `2px solid ${s.ink}`, padding: "22px 26px", display: "flex", justifyContent: "space-between", gap: 20, alignItems: "flex-end" }}>
        <div>
          {kicker && <div style={{ fontSize: 11, color: s.accent, fontWeight: 700 }}>{"// " + kicker.toLowerCase()}</div>}
          <h1 style={{ margin: "8px 0 0", fontFamily: s.heading, fontSize: 28, lineHeight: 1.15, fontWeight: 700, textTransform: "uppercase", letterSpacing: "-0.02em" }}>
            <span style={{ color: s.accent }}>$ </span>
            {title}
          </h1>
          {subtitle && <div style={{ marginTop: 6, fontSize: 12, color: s.muted }}>{subtitle}</div>}
        </div>
        {aside && <div style={{ ...asideBox, color: s.muted, fontSize: 11 }}>{aside}</div>}
      </div>
    );
    bodyPad = "20px 64px 56px";
  } else {
    header = (
      <div style={{ padding: "56px 56px 0 84px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 20 }}>
          <div>
            {kicker && <div style={{ ...kickerBase, color: s.muted }}>{kicker}</div>}
            <h1 style={{ margin: "8px 0 0", fontFamily: s.heading, fontSize: 42, lineHeight: 1.05, letterSpacing: "-0.03em", fontWeight: 700, color: s.accent }}>{title}</h1>
            {subtitle && <div style={{ marginTop: 8, fontSize: 15, color: s.muted }}>{subtitle}</div>}
          </div>
          {aside && <div style={{ ...asideBox, color: s.muted }}>{aside}</div>}
        </div>
        <div style={{ height: 1, background: s.line, marginTop: 26 }} />
      </div>
    );
    bodyPad = "22px 56px 56px 84px";
  }

  return (
    <div style={pageStyle(s)}>
      {L === "sidebar" && (
        <>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 26, background: s.accent }} />
          <div style={{ position: "absolute", left: 38, top: 0, bottom: 0, width: 4, background: s.accent2, opacity: 0.45 }} />
        </>
      )}
      {header}
      <div style={{ padding: bodyPad, position: "relative" }}>{children}</div>
    </div>
  );
}

const Lines = ({ items }: { items: (string | undefined)[] }) => (
  <>
    {items.filter(Boolean).map((x, i) => (
      <div key={i}>{x}</div>
    ))}
  </>
);

/* ------------------------------------------------------------------- Resume */
function Resume({ s, d }: { s: StyleDef; d: Data }) {
  const exp = rows(d.experience);
  const edu = rows(d.education);
  const skills = (d.skills || "").split(",").map((x) => x.trim()).filter(Boolean);
  const contact = [d.email, d.phone, d.location, d.website];

  const ExpList = () => (
    <>
      {exp.map((r, i) => (
        <div key={i} style={{ marginBottom: 15 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
            <b style={{ fontFamily: s.heading, fontSize: 14.5 }}>{r[0]}</b>
            <span style={{ color: s.muted, fontSize: 12, whiteSpace: "nowrap" }}>{r[2]}</span>
          </div>
          <div style={{ color: s.accent, fontWeight: 600, fontSize: 12.5 }}>{r[1]}</div>
          {r[3] && <div style={{ marginTop: 3, color: mix(s.ink, s.paper, 0.2) }}>{r[3]}</div>}
        </div>
      ))}
    </>
  );

  if (s.layout === "sidebar") {
    return (
      <div style={{ ...pageStyle(s), display: "flex", alignItems: "stretch" }}>
        <div style={{ width: 262, background: s.accent, color: "#fff", padding: "56px 28px", boxSizing: "border-box" }}>
          <div style={{ width: 74, height: 74, borderRadius: 99, background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: s.heading, fontSize: 28, fontWeight: 700 }}>
            {(d.name || "?").split(" ").map((w) => w[0]).slice(0, 2).join("")}
          </div>
          <h1 style={{ margin: "18px 0 4px", fontFamily: s.heading, fontSize: 30, lineHeight: 1.05, letterSpacing: "-0.02em" }}>{d.name}</h1>
          <div style={{ opacity: 0.85, fontSize: 14 }}>{d.title}</div>
          <div style={{ marginTop: 30, fontSize: 11, letterSpacing: "0.16em", fontWeight: 700, opacity: 0.7 }}>CONTACT</div>
          <div style={{ marginTop: 8, fontSize: 12.5, lineHeight: 1.9, wordBreak: "break-word" }}>
            <Lines items={contact} />
          </div>
          <div style={{ marginTop: 28, fontSize: 11, letterSpacing: "0.16em", fontWeight: 700, opacity: 0.7 }}>SKILLS</div>
          <div style={{ marginTop: 8, fontSize: 12.5, lineHeight: 1.9 }}>
            <Lines items={skills} />
          </div>
          <div style={{ marginTop: 28, fontSize: 11, letterSpacing: "0.16em", fontWeight: 700, opacity: 0.7 }}>EDUCATION</div>
          {edu.map((r, i) => (
            <div key={i} style={{ marginTop: 10, fontSize: 12.5 }}>
              <b>{r[0]}</b>
              <div style={{ opacity: 0.85 }}>{r[1]}</div>
              <div style={{ opacity: 0.65, fontSize: 11.5 }}>{r[2]}</div>
            </div>
          ))}
        </div>
        <div style={{ flex: 1, padding: "56px 48px 56px 40px", boxSizing: "border-box" }}>
          <SH s={s} top={0}>Profile</SH>
          <p style={{ margin: 0 }}>{d.summary}</p>
          <SH s={s} top={30}>Experience</SH>
          <ExpList />
        </div>
      </div>
    );
  }

  return (
    <Shell s={s} kicker={d.title} title={d.name || ""} aside={<Lines items={contact} />}>
      {d.summary && (
        <>
          <SH s={s} top={0}>Profile</SH>
          <p style={{ margin: 0 }}>{d.summary}</p>
        </>
      )}
      <SH s={s}>Experience</SH>
      <ExpList />
      <SH s={s}>Education</SH>
      {edu.map((r, i) => (
        <div key={i} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, gap: 12 }}>
          <div>
            <b style={{ fontFamily: s.heading }}>{r[0]}</b>
            <span style={{ color: s.muted }}> — {r[1]}</span>
          </div>
          <span style={{ color: s.muted, fontSize: 12, whiteSpace: "nowrap" }}>{r[2]}</span>
        </div>
      ))}
      <SH s={s}>Skills</SH>
      <div>
        {skills.map((k, i) => (
          <Chip key={i} s={s}>{k}</Chip>
        ))}
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------- Cover letter */
function Cover({ s, d }: { s: StyleDef; d: Data }) {
  const paras = lines(d.body);
  return (
    <Shell s={s} kicker="Cover Letter" title={d.name || ""} subtitle={d.role} aside={<Lines items={[d.email, d.phone]} />}>
      <div style={{ color: s.muted, marginTop: 8 }}>{d.date}</div>
      <div style={{ marginTop: 22, lineHeight: 1.5 }}>
        <b style={{ fontFamily: s.heading }}>{d.recipient}</b>
        <div>{d.company}</div>
        <div style={{ color: s.muted }}>{d.address}</div>
      </div>
      {d.subject && (
        <div style={{ marginTop: 26, fontFamily: s.heading, fontWeight: 700, fontSize: 15, color: s.accent }}>Re: {d.subject}</div>
      )}
      <div style={{ marginTop: 18, fontSize: 14 }}>
        {paras.map((p, i) => (
          <p key={i} style={{ margin: "0 0 14px" }}>{p}</p>
        ))}
      </div>
      <div style={{ marginTop: 22, fontSize: 14 }}>{d.closing}</div>
      <div style={{ marginTop: 28, fontFamily: s.layout === "editorial" ? s.heading : s.heading, fontSize: 24, fontStyle: s.layout === "editorial" ? "italic" : "normal", color: s.accent, fontWeight: 600 }}>
        {d.name}
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------- Invoice / Quotation */
function Party({ s, label, text }: { s: StyleDef; label: string; text?: string }) {
  const [first, ...rest] = lines(text);
  return (
    <div style={{ flex: 1 }}>
      <div style={{ fontFamily: s.heading, fontSize: 10.5, letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: 700, color: s.accent, marginBottom: 6 }}>{label}</div>
      <b style={{ fontFamily: s.heading, fontSize: 15 }}>{first}</b>
      {rest.map((r, i) => (
        <div key={i} style={{ color: s.muted, fontSize: 12.5 }}>{r}</div>
      ))}
    </div>
  );
}

function InvoiceDoc({ s, d, mode }: { s: StyleDef; d: Data; mode: "invoice" | "quote" }) {
  const cur = d.currency || "$";
  const items = rows(d.items).map((r) => ({ desc: r[0] || "", qty: num(r[1] || "1"), price: num(r[2]) }));
  const sub = items.reduce((a, i) => a + i.qty * i.price, 0);
  const disc = num(d.discount);
  const taxable = Math.max(sub - disc, 0);
  const tax = (taxable * num(d.tax)) / 100;
  const total = taxable + tax;
  const isInv = mode === "invoice";
  const grid = "1fr 60px 100px 110px";
  const th = thStyle(s);
  const right = { textAlign: "right" as const };

  return (
    <Shell
      s={s}
      kicker={`No. ${d.number || ""}`}
      title={isInv ? "Invoice" : "Quotation"}
      aside={
        <>
          <div>Issued: {d.date}</div>
          <div>{isInv ? "Due" : "Valid until"}: {d.due}</div>
        </>
      }
    >
      <div style={{ display: "flex", gap: 30, marginTop: 6 }}>
        <Party s={s} label="From" text={d.from} />
        <Party s={s} label={isInv ? "Bill to" : "Prepared for"} text={d.to} />
      </div>

      <div style={{ marginTop: 34 }}>
        <div style={{ display: "grid", gridTemplateColumns: grid, ...th, padding: 0 }}>
          <div style={{ padding: th.padding }}>Description</div>
          <div style={{ padding: th.padding, ...right }}>Qty</div>
          <div style={{ padding: th.padding, ...right }}>Unit</div>
          <div style={{ padding: th.padding, ...right }}>Amount</div>
        </div>
        {items.map((it, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: grid, borderBottom: `1px solid ${s.line}` }}>
            <div style={{ padding: "11px 12px" }}>{it.desc}</div>
            <div style={{ padding: "11px 12px", ...right }}>{it.qty}</div>
            <div style={{ padding: "11px 12px", ...right }}>{money(cur, it.price)}</div>
            <div style={{ padding: "11px 12px", ...right, fontWeight: 600 }}>{money(cur, it.qty * it.price)}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 22 }}>
        <div style={{ width: 300 }}>
          <Row label="Subtotal" value={money(cur, sub)} />
          {disc > 0 && <Row label="Discount" value={"− " + money(cur, disc)} />}
          <Row label={`Tax (${num(d.tax)}%)`} value={money(cur, tax)} />
          <div style={{ ...emphStyle(s), marginTop: 10, padding: "13px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: s.heading }}>
            <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" }}>{isInv ? "Total due" : "Total"}</span>
            <span style={{ fontSize: 22, fontWeight: 800 }}>{money(cur, total)}</span>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 30, marginTop: 40 }}>
        {d.notes && (
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: s.heading, fontSize: 10.5, letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: 700, color: s.accent, marginBottom: 6 }}>{isInv ? "Notes" : "Terms"}</div>
            <div style={{ color: s.muted, fontSize: 12.5 }}>{d.notes}</div>
          </div>
        )}
        {d.payment && (
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: s.heading, fontSize: 10.5, letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: 700, color: s.accent, marginBottom: 6 }}>{isInv ? "Payment" : "Next steps"}</div>
            <div style={{ color: s.muted, fontSize: 12.5 }}>{d.payment}</div>
          </div>
        )}
      </div>
      {!isInv && (
        <div style={{ marginTop: 50, display: "flex", gap: 40 }}>
          {["Client signature", "Date"].map((l) => (
            <div key={l} style={{ flex: 1, borderTop: `1px solid ${s.ink}`, paddingTop: 6, fontSize: 11, color: s.muted }}>{l}</div>
          ))}
        </div>
      )}
    </Shell>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "5px 12px", fontSize: 13 }}>
      <span style={{ opacity: 0.65 }}>{label}</span>
      <span style={{ fontWeight: 600 }}>{value}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ Receipt */
function ReceiptDoc({ s, d }: { s: StyleDef; d: Data }) {
  const W = 520;
  const H = 860;
  const cur = d.currency || "$";
  const items = rows(d.items).map((r) => ({ name: r[0] || "", qty: num(r[1] || "1"), price: num(r[2]) }));
  const sub = items.reduce((a, i) => a + i.qty * i.price, 0);
  const tax = (sub * num(d.tax)) / 100;
  const total = sub + tax;
  const bars = (d.number || "0000").split("").flatMap((c) => {
    const n = c.charCodeAt(0);
    return [1 + (n % 3), 1 + ((n >> 2) % 3), 2 + ((n >> 1) % 2), 1];
  });
  const dash = `1px dashed ${s.muted}`;
  const gp = s.layout === "gradient";
  return (
    <div style={{ ...pageStyle(s, W, H), padding: gp ? 18 : 0 }}>
      <div
        style={{
          background: s.hero,
          color: s.heroInk,
          padding: "38px 30px 34px",
          textAlign: "center",
          borderRadius: gp ? 22 : 0,
          border: s.layout === "mono" ? `2px solid ${s.ink}` : undefined,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div style={{ position: "absolute", right: -40, top: -50, width: 160, height: 160, borderRadius: 999, background: "rgba(255,255,255,0.1)" }} />
        <div style={{ fontFamily: s.heading, fontSize: 30, fontWeight: 700, letterSpacing: s.layout === "editorial" ? 0 : "-0.02em", fontStyle: s.layout === "editorial" ? "italic" : "normal", position: "relative" }}>{d.store}</div>
        <div style={{ fontSize: 12, opacity: 0.8, marginTop: 4, position: "relative" }}>{d.address}</div>
      </div>
      <div style={{ padding: "26px 34px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: s.muted }}>
          <span>#{d.number}</span>
          <span>{d.date}</span>
        </div>
        <div style={{ borderTop: dash, margin: "14px 0" }} />
        {items.map((it, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", gap: 10 }}>
            <span>
              {it.name} <span style={{ color: s.muted }}>× {it.qty}</span>
            </span>
            <b>{money(cur, it.qty * it.price)}</b>
          </div>
        ))}
        <div style={{ borderTop: dash, margin: "14px 0 8px" }} />
        <Row label="Subtotal" value={money(cur, sub)} />
        <Row label={`Tax (${num(d.tax)}%)`} value={money(cur, tax)} />
        <div style={{ ...emphStyle(s), display: "flex", justifyContent: "space-between", padding: "12px 14px", marginTop: 8, fontFamily: s.heading, fontSize: 18, fontWeight: 800 }}>
          <span>TOTAL</span>
          <span>{money(cur, total)}</span>
        </div>
        <div style={{ marginTop: 18, fontSize: 12, color: s.muted, display: "flex", justifyContent: "space-between" }}>
          <span>Paid with {d.method}</span>
          <span>Served by {d.cashier}</span>
        </div>
        <div style={{ borderTop: dash, margin: "18px 0" }} />
        <div style={{ textAlign: "center", fontFamily: s.heading, fontSize: 15, fontWeight: 600 }}>{d.thanks}</div>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "stretch", height: 54, marginTop: 20, gap: 0 }}>
          {bars.map((w, i) => (
            <div key={i} style={{ width: w * 1.6, background: i % 2 === 0 ? s.ink : "transparent" }} />
          ))}
        </div>
        <div style={{ textAlign: "center", fontSize: 10, letterSpacing: "0.3em", color: s.muted, marginTop: 6 }}>{(d.number || "").replace(/\W/g, "")}</div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- Certificate */
function Certificate({ s, d }: { s: StyleDef; d: Data }) {
  const W = 1123;
  const H = 794;
  const L = s.layout;
  const dark = L === "bold";
  const bg = L === "gradient" ? s.hero : dark ? s.ink : s.paper;
  const fg = dark ? "#fff" : s.ink;
  const mut = dark ? "#a1a1aa" : s.muted;
  const abs = (inset: number, extra: CSSProperties): CSSProperties => ({ position: "absolute", top: inset, left: inset, right: inset, bottom: inset, boxSizing: "border-box", ...extra });
  const left = L === "sidebar" ? 250 : 0;

  const seal = (
    <div style={{ width: 98, height: 98, borderRadius: 99, background: `linear-gradient(135deg, ${s.accent}, ${s.accent2})`, border: "4px double rgba(255,255,255,0.8)", boxShadow: `0 0 0 7px ${rgba(s.accent, 0.22)}`, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 42 }}>★</div>
  );

  return (
    <div style={{ width: W, height: H, position: "relative", background: bg, color: fg, fontFamily: s.body, overflow: "hidden", boxSizing: "border-box" }}>
      {L === "swiss" && (
        <>
          <div style={abs(28, { border: `10px solid ${s.ink}` })} />
          <div style={abs(54, { border: `1px solid ${s.accent}` })} />
          <div style={{ position: "absolute", top: 28, left: 70, width: 150, height: 18, background: s.accent }} />
        </>
      )}
      {L === "bold" && (
        <>
          <div style={abs(30, { border: `2px solid ${s.accent}` })} />
          <div style={abs(44, { border: "1px solid rgba(255,255,255,0.18)" })} />
        </>
      )}
      {L === "gradient" && <div style={abs(22, { background: "#fff", borderRadius: 30 })} />}
      {L === "editorial" && (
        <>
          <div style={abs(28, { border: `3px double ${s.accent}` })} />
          <div style={abs(50, { border: `1px solid ${s.accent}` })} />
        </>
      )}
      {L === "mono" && (
        <>
          <div style={abs(30, { border: `2px dashed ${s.ink}` })} />
          <div style={{ position: "absolute", top: 48, left: 60, fontSize: 12, color: s.accent, fontWeight: 700 }}>{"// verified"}</div>
        </>
      )}
      {L === "sidebar" && (
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 250, background: s.accent, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 20, color: "#fff" }}>
          <div style={{ width: 130, height: 130, borderRadius: 99, border: "4px double rgba(255,255,255,0.8)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 58 }}>★</div>
          <div style={{ fontFamily: s.heading, letterSpacing: "0.3em", fontSize: 12, fontWeight: 700 }}>{(d.org || "").toUpperCase()}</div>
        </div>
      )}

      <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, left, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 110px", boxSizing: "border-box" }}>
        {L !== "sidebar" && (
          <div style={{ fontFamily: s.heading, fontSize: 13, letterSpacing: "0.34em", fontWeight: 700, color: s.accent, textTransform: "uppercase" }}>{d.org}</div>
        )}
        <div style={{ fontFamily: s.heading, fontSize: L === "mono" ? 40 : 58, lineHeight: 1.05, fontWeight: L === "editorial" ? 700 : 800, letterSpacing: "-0.03em", marginTop: 16, textTransform: L === "mono" ? "uppercase" : "none", fontStyle: L === "editorial" ? "italic" : "normal" }}>{d.title}</div>
        <div style={{ marginTop: 30, fontSize: 14, color: mut, letterSpacing: "0.04em" }}>This certificate is proudly presented to</div>
        <div style={{ fontFamily: s.heading, fontSize: 56, fontStyle: L === "editorial" ? "italic" : "normal", fontWeight: 600, marginTop: 12, padding: "0 40px 10px", borderBottom: `2px solid ${s.accent}`, color: L === "gradient" || L === "sidebar" ? s.accent : fg }}>{d.recipient}</div>
        <div style={{ marginTop: 24, maxWidth: 680, fontSize: 17, lineHeight: 1.6, color: mut }}>{d.reason}</div>
        <div style={{ marginTop: 44, width: "100%", display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 20 }}>
          <div style={{ width: 210 }}>
            <div style={{ fontSize: 17, fontFamily: s.heading, fontWeight: 600, paddingBottom: 6 }}>{d.date}</div>
            <div style={{ borderTop: `1px solid ${mut}`, paddingTop: 6, fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", color: mut }}>Date</div>
          </div>
          {L !== "sidebar" ? seal : <div />}
          <div style={{ width: 210 }}>
            <div style={{ fontSize: 24, fontFamily: L === "editorial" ? s.heading : "'Playfair Display', Georgia, serif", fontStyle: "italic", paddingBottom: 4, color: s.accent }}>{d.signer}</div>
            <div style={{ borderTop: `1px solid ${mut}`, paddingTop: 6, fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", color: mut }}>{d.signerRole}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------- Report */
function Report({ s, d }: { s: StyleDef; d: Data }) {
  return (
    <Shell s={s} kicker={[d.org, d.date].filter(Boolean).join("  ·  ")} title={d.title || ""} subtitle={d.subtitle} aside={d.author}>
      {d.summary && (
        <div
          style={{
            margin: "6px 0 4px",
            padding: "16px 20px",
            background: tint(s, 0.93),
            borderLeft: s.layout === "gradient" ? undefined : `4px solid ${s.accent}`,
            borderRadius: s.layout === "gradient" ? 16 : 0,
            fontSize: 14.5,
            fontStyle: s.layout === "editorial" ? "italic" : "normal",
            border: s.layout === "mono" ? `1px solid ${s.ink}` : undefined,
          }}
        >
          <div style={{ fontFamily: s.heading, fontSize: 10.5, letterSpacing: "0.14em", fontWeight: 700, color: s.accent, textTransform: "uppercase", marginBottom: 4, fontStyle: "normal" }}>Executive summary</div>
          {d.summary}
        </div>
      )}
      <RichText s={s} text={d.content || ""} />
    </Shell>
  );
}

/* ------------------------------------------------------------------ Minutes */
function Minutes({ s, d }: { s: StyleDef; d: Data }) {
  const meta = [
    ["Date", d.date],
    ["Time", d.time],
    ["Location", d.location],
    ["Facilitator", d.chair],
  ];
  const att = (d.attendees || "").split(",").map((x) => x.trim()).filter(Boolean);
  const acts = rows(d.actions);
  const grid = "1fr 140px 100px";
  const th = thStyle(s);
  return (
    <Shell s={s} kicker="Meeting Minutes" title={d.title || ""}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginTop: 4 }}>
        {meta.map(([k, v]) => (
          <div key={k} style={{ padding: "10px 12px", background: tint(s, 0.94), border: `1px solid ${s.line}`, borderRadius: s.layout === "gradient" ? 14 : 0 }}>
            <div style={{ fontFamily: s.heading, fontSize: 9.5, letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: 700, color: s.accent }}>{k}</div>
            <div style={{ fontWeight: 600, fontSize: 13, marginTop: 2 }}>{v}</div>
          </div>
        ))}
      </div>
      <SH s={s}>Attendees</SH>
      <div>{att.map((a, i) => <Chip key={i} s={s}>{a}</Chip>)}</div>
      <SH s={s}>Agenda</SH>
      <ol style={{ margin: 0, padding: 0, listStyle: "none" }}>
        {lines(d.agenda).map((a, i) => (
          <li key={i} style={{ display: "flex", gap: 12, marginBottom: 5 }}>
            <b style={{ color: s.accent, fontFamily: s.heading, width: 22 }}>{String(i + 1).padStart(2, "0")}</b>
            <span>{a}</span>
          </li>
        ))}
      </ol>
      <RichText s={s} text={d.notes || ""} />
      <SH s={s}>Action items</SH>
      <div style={{ display: "grid", gridTemplateColumns: grid, ...th, padding: 0 }}>
        {["Task", "Owner", "Due"].map((h) => (
          <div key={h} style={{ padding: th.padding }}>{h}</div>
        ))}
      </div>
      {acts.map((r, i) => (
        <div key={i} style={{ display: "grid", gridTemplateColumns: grid, borderBottom: `1px solid ${s.line}` }}>
          <div style={{ padding: "9px 12px" }}>{r[0]}</div>
          <div style={{ padding: "9px 12px", fontWeight: 600 }}>{r[1]}</div>
          <div style={{ padding: "9px 12px", color: s.muted }}>{r[2]}</div>
        </div>
      ))}
    </Shell>
  );
}

/* ------------------------------------------------------------------- Flyer */
function Flyer({ s, d }: { s: StyleDef; d: Data }) {
  const L = s.layout;
  const info = [
    ["When", d.date],
    ["Time", d.time],
    ["Where", d.venue],
  ];
  return (
    <div style={{ ...pageStyle(s), display: "flex", flexDirection: "column", height: PH }}>
      <div style={{ background: s.hero, color: s.heroInk, height: 680, position: "relative", overflow: "hidden", padding: "64px 56px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <div style={{ position: "absolute", right: -120, top: -100, width: 480, height: 480, borderRadius: 999, background: "rgba(255,255,255,0.12)" }} />
        <div style={{ position: "absolute", right: 90, bottom: -150, width: 300, height: 300, borderRadius: 999, background: L === "bold" ? s.accent : "rgba(255,255,255,0.1)" }} />
        <div style={{ position: "relative" }}>
          <span style={{ fontFamily: s.heading, fontSize: 12, fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", border: "1.5px solid currentColor", padding: "7px 14px", borderRadius: L === "gradient" ? 99 : 0 }}>{d.kicker}</span>
        </div>
        <div style={{ position: "relative" }}>
          <div style={{ fontFamily: s.heading, fontSize: L === "mono" ? 70 : 100, lineHeight: 0.94, fontWeight: L === "editorial" ? 700 : 800, letterSpacing: "-0.045em", fontStyle: L === "editorial" ? "italic" : "normal", textTransform: L === "mono" ? "uppercase" : "none", maxWidth: 640 }}>{d.title}</div>
          <div style={{ marginTop: 22, fontSize: 22, opacity: 0.9, maxWidth: 520 }}>{d.tagline}</div>
        </div>
      </div>
      <div style={{ padding: "40px 56px", flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1.4fr", gap: 24 }}>
          {info.map(([k, v]) => (
            <div key={k} style={{ borderTop: `3px solid ${s.accent}`, paddingTop: 10 }}>
              <div style={{ fontFamily: s.heading, fontSize: 10.5, letterSpacing: "0.16em", textTransform: "uppercase", fontWeight: 700, color: s.muted }}>{k}</div>
              <div style={{ fontFamily: s.heading, fontSize: 19, fontWeight: 700, marginTop: 4, lineHeight: 1.25 }}>{v}</div>
            </div>
          ))}
        </div>
        <p style={{ margin: "26px 0", fontSize: 16, lineHeight: 1.65, color: mix(s.ink, s.paper, 0.15), maxWidth: 600 }}>{d.description}</p>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
          <div style={{ ...emphStyle(s), background: L === "gradient" ? s.hero : s.accent, color: L === "editorial" || L === "mono" ? "#fff" : "#fff", border: "none", borderRadius: L === "gradient" ? 99 : 0, padding: "16px 28px", fontFamily: s.heading, fontWeight: 700, fontSize: 17, ...(L === "bold" ? { color: s.ink } : {}) }}>{d.cta}</div>
          <div style={{ fontFamily: s.heading, fontWeight: 600, fontSize: 14, color: s.muted }}>{d.contact}</div>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------- Menu */
function Menu({ s, d }: { s: StyleDef; d: Data }) {
  type Sec = { title: string; items: string[][] };
  const secs: Sec[] = [];
  lines(d.content).forEach((l) => {
    if (l.startsWith("# ")) secs.push({ title: l.slice(2), items: [] });
    else {
      if (!secs.length) secs.push({ title: "Menu", items: [] });
      secs[secs.length - 1].items.push(l.split("|").map((x) => x.trim()));
    }
  });
  const colA: Sec[] = [];
  const colB: Sec[] = [];
  const total = secs.reduce((a, x) => a + x.items.length + 2, 0);
  let acc = 0;
  secs.forEach((x) => {
    (acc < total / 2 ? colA : colB).push(x);
    acc += x.items.length + 2;
  });
  const Col = ({ list }: { list: Sec[] }) => (
    <div style={{ flex: 1 }}>
      {list.map((sec, i) => (
        <div key={i}>
          <SH s={s} top={i === 0 ? 0 : 22}>{sec.title}</SH>
          {sec.items.map((it, k) => (
            <div key={k} style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                <b style={{ fontFamily: s.heading, fontSize: 14.5 }}>{it[0]}</b>
                <span style={{ flex: 1, borderBottom: `1px dotted ${s.muted}`, transform: "translateY(-3px)" }} />
                <b style={{ color: s.accent, fontFamily: s.heading }}>{price(it[1])}</b>
              </div>
              {it[2] && <div style={{ color: s.muted, fontSize: 12, marginTop: 1 }}>{it[2]}</div>}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
  return (
    <Shell s={s} kicker="Menu" title={d.name || ""} subtitle={d.tagline}>
      <div style={{ display: "flex", gap: 40, marginTop: 4 }}>
        <Col list={colA} />
        <Col list={colB} />
      </div>
      {d.footer && (
        <div style={{ marginTop: 36, paddingTop: 16, borderTop: `1px solid ${s.line}`, textAlign: "center", fontSize: 12, color: s.muted }}>{d.footer}</div>
      )}
    </Shell>
  );
}

/* ------------------------------------------------------------------- Public */
export function DocView({ typeId, styleId, data, accent }: { typeId: string; styleId: string; data: Data; accent?: string | null }) {
  const s = resolveStyle(getStyle(styleId), accent);
  switch (typeId) {
    case "resume":
      return <Resume s={s} d={data} />;
    case "cover":
      return <Cover s={s} d={data} />;
    case "invoice":
      return <InvoiceDoc s={s} d={data} mode="invoice" />;
    case "quote":
      return <InvoiceDoc s={s} d={data} mode="quote" />;
    case "receipt":
      return <ReceiptDoc s={s} d={data} />;
    case "certificate":
      return <Certificate s={s} d={data} />;
    case "report":
      return <Report s={s} d={data} />;
    case "minutes":
      return <Minutes s={s} d={data} />;
    case "flyer":
      return <Flyer s={s} d={data} />;
    case "menu":
      return <Menu s={s} d={data} />;
    default:
      return null;
  }
}
