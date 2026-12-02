import { useState } from "react";
import { ArrowLeft, Download, Eye, Loader2, Pencil, RotateCcw, Eraser } from "lucide-react";
import { getTemplate } from "../lib/registry";
import { getType } from "../lib/docTypes";
import { styles, swatches, getStyle } from "../lib/styles";
import { exportTemplatePdf, slug } from "../lib/pdf";
import { useStored } from "../lib/hooks";
import type { Data } from "../lib/types";
import { DocView } from "./docs";
import { Scaled } from "./Scaled";

const FIELD = "w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-[15px] outline-none transition placeholder:text-black/30 focus:border-black";

export function Editor({ id }: { id: string }) {
  const tpl = getTemplate(id);
  if (!tpl) {
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <h1 className="font-['Space_Grotesk'] text-4xl font-bold">Template not found</h1>
        <a href="#/templates" className="mt-6 inline-block rounded-full bg-[#111] px-6 py-3 font-semibold text-white">Browse templates</a>
      </div>
    );
  }
  return <EditorInner key={tpl.typeId} typeId={tpl.typeId} styleId={tpl.styleId} name={tpl.name} no={tpl.no} />;
}

function EditorInner({ typeId, styleId, name, no }: { typeId: string; styleId: string; name: string; no: number }) {
  const type = getType(typeId);
  const style = getStyle(styleId);
  const [data, setData] = useStored<Data>(`pf:data:${typeId}`, type.sample);
  const [accent, setAccent] = useStored<string | null>(`pf:accent:${typeId}`, null);
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const d: Data = { ...type.sample, ...data };

  const set = (k: string, v: string) => setData((p) => ({ ...p, [k]: v }));

  const download = async () => {
    setBusy(true);
    setError("");
    try {
      await exportTemplatePdf(typeId, styleId, d, accent, slug(d.name || d.title || d.store || d.number || type.short));
    } catch (e) {
      console.error(e);
      setError("Could not create the PDF. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const DownloadBtn = ({ className = "" }: { className?: string }) => (
    <button onClick={download} disabled={busy} className={`inline-flex items-center justify-center gap-2 rounded-full bg-[#ff4d1c] px-6 py-3 text-[15px] font-semibold text-white shadow-[0_8px_20px_-8px_#ff4d1c] transition hover:bg-[#111] disabled:opacity-60 ${className}`}>
      {busy ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
      {busy ? "Creating…" : "Download PDF"}
    </button>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-32 pt-5 sm:px-6 lg:pb-12">
      {/* Top bar */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <a href="#/templates" className="inline-flex items-center gap-1.5 text-sm font-medium text-black/55 hover:text-black"><ArrowLeft size={16} /> Templates</a>
          <h1 className="mt-1 truncate font-['Space_Grotesk'] text-2xl font-bold tracking-tight sm:text-3xl">
            {name} <span className="ml-1 align-middle font-mono text-xs font-normal text-black/40">No. {String(no).padStart(2, "0")}</span>
          </h1>
        </div>
        <DownloadBtn className="hidden lg:inline-flex" />
      </div>

      {/* Design controls */}
      <div className="mt-5 rounded-3xl border border-black/10 bg-white/70 p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 [&::-webkit-scrollbar]:hidden">
            {styles.map((s) => (
              <a key={s.id} href={`#/t/${typeId}-${s.id}`} className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition ${s.id === styleId ? "border-[#111] bg-[#111] text-white" : "border-black/15 bg-white hover:border-black"}`}>
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.accent }} />
                {s.name}
              </a>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold uppercase tracking-[0.14em] text-black/40">Accent</span>
            <button onClick={() => setAccent(null)} title="Default colour" className={`grid h-8 w-8 place-items-center rounded-full border-2 transition ${!accent ? "border-black" : "border-transparent"}`} aria-label="Default accent">
              <span className="h-5 w-5 rounded-full ring-1 ring-black/10" style={{ background: style.accent }} />
            </button>
            {swatches.map((c) => (
              <button key={c} onClick={() => setAccent(c)} aria-label={`Accent ${c}`} className={`grid h-8 w-8 place-items-center rounded-full border-2 transition ${accent === c ? "border-black" : "border-transparent"}`}>
                <span className="h-5 w-5 rounded-full" style={{ background: c }} />
              </button>
            ))}
            <label className="relative grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-dashed border-black/30 text-xs text-black/50" title="Custom colour">
              +
              <input type="color" value={accent || style.accent} onChange={(e) => setAccent(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" aria-label="Custom accent colour" />
            </label>
          </div>
        </div>
      </div>

      {/* Mobile tabs */}
      <div className="mt-5 grid grid-cols-2 gap-1 rounded-full bg-black/5 p-1 lg:hidden">
        {([["edit", "Edit", Pencil], ["preview", "Preview", Eye]] as const).map(([k, l, I]) => (
          <button key={k} onClick={() => { setTab(k); window.scrollTo({ top: 0, behavior: "smooth" }); }} className={`inline-flex items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold transition ${tab === k ? "bg-white shadow" : "text-black/55"}`}>
            <I size={16} /> {l}
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(340px,430px)_1fr]">
        {/* Form */}
        <aside className={`${tab === "edit" ? "block" : "hidden"} lg:block`}>
          <div className="rounded-3xl border border-black/10 bg-white/70 p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="font-['Space_Grotesk'] text-lg font-bold">Content</div>
              <div className="flex gap-1">
                <button onClick={() => setData(type.sample)} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-black/60 hover:bg-black/5"><RotateCcw size={13} /> Sample</button>
                <button onClick={() => setData(Object.fromEntries(type.fields.map((f) => [f.key, ""])))} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-black/60 hover:bg-black/5"><Eraser size={13} /> Clear</button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3.5">
              {type.fields.map((f) => (
                <label key={f.key} className={f.half ? "col-span-2 sm:col-span-1 lg:col-span-2 xl:col-span-1" : "col-span-2"}>
                  <span className="mb-1 block text-xs font-semibold text-black/60">{f.label}</span>
                  {f.type === "textarea" ? (
                    <textarea rows={f.rows || 3} value={d[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)} placeholder={f.placeholder} className={FIELD + " resize-y leading-relaxed"} />
                  ) : (
                    <input type="text" inputMode={f.type === "email" ? "email" : "text"} value={d[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)} placeholder={f.placeholder} className={FIELD} />
                  )}
                  {f.hint && <span className="mt-1 block text-[11px] text-black/40">{f.hint}</span>}
                </label>
              ))}
            </div>
            <button onClick={() => { setTab("preview"); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-black/20 py-3 text-sm font-semibold lg:hidden">
              <Eye size={16} /> See preview
            </button>
          </div>
        </aside>

        {/* Preview */}
        <section className={`${tab === "preview" ? "block" : "hidden"} lg:block`}>
          <div className="rounded-3xl bg-[#dcd8cb] p-3 sm:p-6 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6.5rem)] lg:overflow-auto">
            <div className="mx-auto shadow-[0_20px_50px_-15px_rgba(0,0,0,0.4)]" style={{ maxWidth: type.size[0] }}>
              <Scaled width={type.size[0]} height={type.size[1]}>
                <DocView typeId={typeId} styleId={styleId} data={d} accent={accent} />
              </Scaled>
            </div>
            <p className="mt-4 text-center text-xs text-black/50">Live preview · {type.size[0] > type.size[1] ? "Landscape" : type.size[1] === 1123 ? "A4" : "Compact"} · long content flows onto extra pages</p>
          </div>
        </section>
      </div>

      {error && <div className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>}

      {/* Mobile action bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-black/10 bg-[#f6f4ee]/95 p-3 backdrop-blur lg:hidden" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
        <DownloadBtn className="w-full" />
      </div>
    </div>
  );
}
