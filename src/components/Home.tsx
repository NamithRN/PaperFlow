import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, Search, ShieldCheck, Smartphone, Palette, Zap, Sparkles } from "lucide-react";
import { templates } from "../lib/registry";
import { categories, docTypes, getType } from "../lib/docTypes";
import { getStyle, styles } from "../lib/styles";
import { DocView } from "./docs";
import { Scaled } from "./Scaled";
import { useInView } from "../lib/hooks";
import { ICONS, DEV } from "./chrome";
import { TOOLS } from "./tools";

export function TemplatePreview({ typeId, styleId, lazy = true }: { typeId: string; styleId: string; lazy?: boolean }) {
  const t = getType(typeId);
  const [ref, seen] = useInView<HTMLDivElement>();
  const show = !lazy || seen;
  return (
    <div ref={ref} style={{ aspectRatio: `${t.size[0]} / ${t.size[1]}` }} className="w-full overflow-hidden bg-white">
      {show && (
        <Scaled width={t.size[0]} height={t.size[1]} crop>
          <DocView typeId={typeId} styleId={styleId} data={t.sample} />
        </Scaled>
      )}
    </div>
  );
}

function Card({ id, no, name, typeId, styleId }: { id: string; no: number; name: string; typeId: string; styleId: string }) {
  const t = getType(typeId);
  const s = getStyle(styleId);
  const ratio = t.size[0] / t.size[1];
  const wPct = Math.min(100, (ratio / 0.8) * 100);
  return (
    <a href={`#/t/${id}`} className="group block">
      <div className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-2xl border border-black/10 bg-[#e9e6dc] p-4 transition duration-300 group-hover:-translate-y-1 group-hover:border-black/30 group-hover:shadow-[0_20px_40px_-20px_rgba(0,0,0,0.35)]">
        <div style={{ width: `${wPct}%` }} className="overflow-hidden rounded-[3px] shadow-[0_6px_24px_-8px_rgba(0,0,0,0.35)] ring-1 ring-black/5">
          <TemplatePreview typeId={typeId} styleId={styleId} />
        </div>
        <div className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-center bg-gradient-to-t from-black/70 to-transparent px-4 pb-4 pt-10 transition duration-300 group-hover:translate-y-0 max-md:hidden">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black">
            Use template <ArrowRight size={14} />
          </span>
        </div>
      </div>
      <div className="mt-3 flex items-start justify-between gap-2 px-1">
        <div>
          <div className="text-[15px] font-semibold leading-tight text-[#111]">{name}</div>
          <div className="mt-0.5 text-xs text-black/50">{t.category} · {s.tagline}</div>
        </div>
        <span className="rounded-full bg-black/5 px-2 py-0.5 font-mono text-[11px] text-black/50">{String(no).padStart(2, "0")}</span>
      </div>
    </a>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 opacity-[0.5]" style={{ backgroundImage: "radial-gradient(rgba(0,0,0,0.12) 1px, transparent 1px)", backgroundSize: "22px 22px", maskImage: "linear-gradient(to bottom, black, transparent 85%)" }} />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:pb-24 lg:pt-20">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white/60 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#ff4d1c]" /> Open source · Free forever
          </span>
          <h1 className="mt-6 font-['Space_Grotesk'] text-[clamp(2.6rem,7.5vw,5.6rem)] font-bold leading-[0.95] tracking-[-0.04em] text-[#111]">
            Documents,
            <br />
            made <span className="relative inline-block text-[#ff4d1c]">effortless<svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 12" fill="none" preserveAspectRatio="none"><path d="M2 8c60-8 140-8 296-2" stroke="#ff4d1c" strokeWidth="4" strokeLinecap="round" /></svg></span>.
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-black/65">
            PAPERFLOW is a minimal PDF studio with <b className="text-black">60 designer templates</b> — resumes, invoices, certificates, menus and more — plus tools to merge, split and convert. No sign-up. No uploads. Just paper.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href="#/templates" className="inline-flex items-center gap-2 rounded-full bg-[#111] px-7 py-4 text-[15px] font-semibold text-white transition hover:bg-[#ff4d1c]">
              Browse templates <ArrowRight size={17} />
            </a>
            <a href="#/tools" className="inline-flex items-center gap-2 rounded-full border border-black/20 bg-white/50 px-7 py-4 text-[15px] font-semibold transition hover:border-black hover:bg-white">
              PDF tools
            </a>
          </div>
          <dl className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-black/10 pt-6">
            {[["60", "Templates"], ["10", "Doc types"], ["0", "Uploads"]].map(([n, l]) => (
              <div key={l}>
                <dt className="font-['Space_Grotesk'] text-3xl font-bold tracking-tight sm:text-4xl">{n}</dt>
                <dd className="text-xs uppercase tracking-[0.14em] text-black/50">{l}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mx-auto h-[400px] w-full max-w-[520px] sm:h-[520px]">
          {[
            { t: "flyer", s: "aurora", cls: "left-[2%] top-[8%] w-[44%] -rotate-[8deg]", z: 1 },
            { t: "invoice", s: "noir", cls: "right-[2%] top-[2%] w-[46%] rotate-[7deg]", z: 2 },
            { t: "resume", s: "swiss", cls: "left-[24%] top-[22%] w-[52%] rotate-[-1deg]", z: 3 },
          ].map((c) => (
            <div key={c.t} className={`absolute ${c.cls} animate-[floaty_6s_ease-in-out_infinite] overflow-hidden rounded-md shadow-[0_30px_60px_-20px_rgba(0,0,0,0.45)] ring-1 ring-black/10`} style={{ zIndex: c.z, animationDelay: `${c.z * -1.3}s` }}>
              <TemplatePreview typeId={c.t} styleId={c.s} lazy={false} />
            </div>
          ))}
          <div className="absolute -bottom-2 left-1/2 z-10 -translate-x-1/2 rounded-full bg-[#111] px-5 py-2.5 text-xs font-semibold text-white shadow-xl">
            <Sparkles size={13} className="mr-1.5 inline text-[#ff4d1c]" /> Live preview · 1-click PDF
          </div>
        </div>
      </div>
    </section>
  );
}

function ToolsSection() {
  return (
    <section id="tools" className="mx-auto max-w-7xl scroll-mt-20 px-4 sm:px-6">
      <SectionHead eyebrow="Utilities" title="Every PDF job, one tab." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {TOOLS.map((t, i) => (
          <a key={t.id} href={`#/tool/${t.id}`} className="group relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-3xl border border-black/10 bg-white p-6 transition hover:-translate-y-1 hover:border-black hover:shadow-[0_24px_40px_-24px_rgba(0,0,0,0.4)]">
            <span className="font-mono text-xs text-black/30">0{i + 1}</span>
            <div>
              <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-[#111] text-white transition group-hover:bg-[#ff4d1c]">
                <t.icon size={22} />
              </div>
              <div className="font-['Space_Grotesk'] text-xl font-bold tracking-tight">{t.name}</div>
              <div className="mt-1 text-sm leading-snug text-black/55">{t.desc}</div>
            </div>
            <ArrowUpRight className="absolute right-5 top-5 text-black/30 transition group-hover:text-[#ff4d1c]" size={20} />
          </a>
        ))}
      </div>
    </section>
  );
}

function SectionHead({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
      <div>
        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#ff4d1c]">{eyebrow}</div>
        <h2 className="mt-2 font-['Space_Grotesk'] text-3xl font-bold tracking-[-0.03em] sm:text-5xl">{title}</h2>
      </div>
      {children}
    </div>
  );
}

function Gallery() {
  const [cat, setCat] = useState("All");
  const [style, setStyle] = useState("all");
  const [q, setQ] = useState("");
  const [limit, setLimit] = useState(16);

  const list = useMemo(() => {
    const ql = q.trim().toLowerCase();
    return templates.filter((t) => {
      const ty = getType(t.typeId);
      if (cat !== "All" && ty.category !== cat) return false;
      if (style !== "all" && t.styleId !== style) return false;
      if (ql && !(t.name + " " + ty.name + " " + ty.desc + " " + ty.category).toLowerCase().includes(ql)) return false;
      return true;
    });
  }, [cat, style, q]);

  useEffect(() => setLimit(16), [cat, style, q]);

  const chip = (active: boolean) =>
    `whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition ${active ? "border-[#111] bg-[#111] text-white" : "border-black/15 bg-white/60 hover:border-black"}`;

  return (
    <section id="templates" className="mx-auto max-w-7xl scroll-mt-20 px-4 sm:px-6">
      <SectionHead eyebrow={`${templates.length} templates`} title="Pick a design. Make it yours.">
        <label className="relative block w-full md:w-72">
          <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-black/40" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search resume, invoice…" className="w-full rounded-full border border-black/15 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-black" />
        </label>
      </SectionHead>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
        {categories.map((c) => (
          <button key={c} onClick={() => setCat(c)} className={chip(cat === c)}>{c}</button>
        ))}
      </div>
      <div className="-mx-4 mt-2 flex items-center gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
        <span className="mr-1 text-xs font-semibold uppercase tracking-[0.14em] text-black/40">Style</span>
        <button onClick={() => setStyle("all")} className={chip(style === "all")}>All</button>
        {styles.map((s) => (
          <button key={s.id} onClick={() => setStyle(s.id)} className={chip(style === s.id) + " inline-flex items-center gap-2"}>
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.accent }} />
            {s.name}
          </button>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4">
        {list.slice(0, limit).map((t) => (
          <Card key={t.id} {...t} />
        ))}
      </div>

      {list.length === 0 && (
        <div className="grid place-items-center rounded-3xl border border-dashed border-black/20 py-20 text-center">
          <div className="font-['Space_Grotesk'] text-2xl font-bold">No templates found</div>
          <p className="mt-1 text-black/50">Try another keyword or clear the filters.</p>
          <button className="mt-4 rounded-full bg-[#111] px-5 py-2.5 text-sm font-semibold text-white" onClick={() => { setQ(""); setCat("All"); setStyle("all"); }}>
            Clear filters
          </button>
        </div>
      )}

      {limit < list.length && (
        <div className="mt-12 text-center">
          <button onClick={() => setLimit(limit + 16)} className="rounded-full border border-black/20 bg-white px-8 py-3.5 text-sm font-semibold transition hover:border-black hover:bg-[#111] hover:text-white">
            Show more ({list.length - limit} left)
          </button>
        </div>
      )}
    </section>
  );
}

function Features() {
  const items = [
    { i: ShieldCheck, t: "Private by design", d: "Everything is generated locally in your browser. Files are never uploaded." },
    { i: Smartphone, t: "Mobile friendly", d: "Edit and download on any phone with a touch-first, thumb-reachable interface." },
    { i: Palette, t: "Make it yours", d: "Switch between 6 design systems and recolour any template in one tap." },
    { i: Zap, t: "Instant & free", d: "Live preview, crisp 2× output and zero watermarks. Open source forever." },
  ];
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6">
      <div className="grid gap-px overflow-hidden rounded-3xl border border-black/10 bg-black/10 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((f) => (
          <div key={f.t} className="bg-[#f6f4ee] p-7">
            <f.i size={26} className="text-[#ff4d1c]" />
            <div className="mt-5 font-['Space_Grotesk'] text-lg font-bold">{f.t}</div>
            <p className="mt-1.5 text-sm leading-relaxed text-black/55">{f.d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Types() {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6">
      <SectionHead eyebrow="Document types" title="From CVs to menus." />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {docTypes.map((t) => {
          const I = ICONS[t.icon];
          return (
            <a key={t.id} href={`#/t/${t.id}-swiss`} className="group rounded-2xl border border-black/10 bg-white/60 p-4 transition hover:border-black hover:bg-white">
              <I size={20} className="text-[#ff4d1c]" />
              <div className="mt-3 text-sm font-semibold">{t.name}</div>
              <div className="mt-0.5 text-xs leading-snug text-black/50">{t.desc}</div>
            </a>
          );
        })}
      </div>
    </section>
  );
}

export function Home({ scrollTo }: { scrollTo?: string }) {
  useEffect(() => {
    if (!scrollTo) return;
    const id = window.setTimeout(() => document.getElementById(scrollTo)?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    return () => window.clearTimeout(id);
  }, [scrollTo]);

  return (
    <>
      <Hero />
      <div className="space-y-24">
        <Gallery />
        <Types />
        <ToolsSection />
        <Features />
        <section className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="relative overflow-hidden rounded-[2rem] bg-[#ff4d1c] p-8 text-white sm:p-14">
            <div className="absolute -right-16 -top-16 h-72 w-72 rounded-full bg-white/15" />
            <h3 className="relative max-w-2xl font-['Space_Grotesk'] text-3xl font-bold leading-tight tracking-tight sm:text-5xl">Built in the open. Free for everyone.</h3>
            <p className="relative mt-4 max-w-xl text-white/85">PAPERFLOW is open source and crafted by {DEV.name}. Star it, fork it, or say hi.</p>
            <div className="relative mt-7 flex flex-wrap gap-3">
              <a href={DEV.github} target="_blank" rel="noreferrer" className="rounded-full bg-[#111] px-6 py-3.5 text-sm font-semibold transition hover:bg-white hover:text-black">GitHub</a>
              <a href={DEV.portfolio} target="_blank" rel="noreferrer" className="rounded-full border border-white/70 px-6 py-3.5 text-sm font-semibold transition hover:bg-white hover:text-black">Portfolio</a>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
