import { useRef, useState, type ReactNode } from "react";
import { jsPDF } from "jspdf";
import { PDFDocument } from "pdf-lib";
import { ArrowDown, ArrowLeft, ArrowUp, CheckCircle2, FileImage, FileText, FileType2, Loader2, Merge, Scissors, Trash2, UploadCloud, Download } from "lucide-react";
import { download, slug } from "../lib/pdf";

export const TOOLS = [
  { id: "image", name: "Image → PDF", desc: "Turn photos & scans into a tidy PDF.", icon: FileImage },
  { id: "text", name: "Text → PDF", desc: "Write or paste text, export instantly.", icon: FileType2 },
  { id: "merge", name: "Merge PDFs", desc: "Combine several PDFs into one file.", icon: Merge },
  { id: "split", name: "Split / Extract", desc: "Keep or remove pages by range.", icon: Scissors },
];

/* ------------------------------------------------------------- shared bits */
const PRIMARY =
  "inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#111] px-7 py-4 text-[15px] font-semibold text-white transition hover:bg-[#ff4d1c] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-[#111] sm:w-auto";
const INPUT = "w-full rounded-xl border border-black/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-black";

function Seg<T extends string | number>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: [T, string][] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map(([v, l]) => (
        <button key={String(v)} type="button" onClick={() => onChange(v)} className={`rounded-full border px-4 py-2 text-sm font-medium transition ${value === v ? "border-[#111] bg-[#111] text-white" : "border-black/15 bg-white hover:border-black"}`}>
          {l}
        </button>
      ))}
    </div>
  );
}

function Opt({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <div className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-black/45">{label}</div>
      {children}
    </div>
  );
}

function Drop({ accept, multiple, onFiles, label }: { accept: string; multiple?: boolean; onFiles: (f: File[]) => void; label: string }) {
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const take = (list: FileList | null) => {
    if (!list) return;
    const arr = Array.from(list);
    const ok = arr.filter((f) => accept.split(",").some((a) => (a.startsWith(".") ? f.name.toLowerCase().endsWith(a) : f.type.startsWith(a.replace("*", "")))));
    if (ok.length) onFiles(multiple ? ok : ok.slice(0, 1));
  };
  return (
    <div
      onClick={() => input.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files); }}
      className={`flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-12 text-center transition ${over ? "border-[#ff4d1c] bg-[#ff4d1c]/5" : "border-black/20 bg-white/60 hover:border-black"}`}
    >
      <UploadCloud size={34} className="text-[#ff4d1c]" />
      <div className="mt-3 font-['Space_Grotesk'] text-lg font-bold">{label}</div>
      <div className="mt-1 text-sm text-black/50">Tap to browse or drag &amp; drop · stays on your device</div>
      <input ref={input} type="file" hidden accept={accept} multiple={multiple} onChange={(e) => { take(e.target.files); e.target.value = ""; }} />
    </div>
  );
}

interface Item { id: string; file: File; url?: string; pages?: number }
const uid = () => Math.random().toString(36).slice(2);
const kb = (n: number) => (n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB");

function move<T>(arr: T[], i: number, d: number) {
  const j = i + d;
  if (j < 0 || j >= arr.length) return arr;
  const c = arr.slice();
  [c[i], c[j]] = [c[j], c[i]];
  return c;
}

function FileList({ items, setItems, kind }: { items: Item[]; setItems: (f: (p: Item[]) => Item[]) => void; kind: "image" | "pdf" }) {
  return (
    <ul className="mt-5 space-y-2">
      {items.map((it, i) => (
        <li key={it.id} className="flex items-center gap-3 rounded-2xl border border-black/10 bg-white p-2.5 pr-3">
          <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#f0ede4]">
            {kind === "image" && it.url ? <img src={it.url} alt="" className="h-full w-full object-cover" /> : <FileText className="text-[#ff4d1c]" />}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold">{it.file.name}</div>
            <div className="text-xs text-black/45">{kb(it.file.size)}{it.pages ? ` · ${it.pages} pages` : ""}</div>
          </div>
          <div className="flex shrink-0 items-center gap-0.5">
            <button aria-label="Move up" disabled={i === 0} onClick={() => setItems((p) => move(p, i, -1))} className="grid h-9 w-9 place-items-center rounded-full hover:bg-black/5 disabled:opacity-25"><ArrowUp size={16} /></button>
            <button aria-label="Move down" disabled={i === items.length - 1} onClick={() => setItems((p) => move(p, i, 1))} className="grid h-9 w-9 place-items-center rounded-full hover:bg-black/5 disabled:opacity-25"><ArrowDown size={16} /></button>
            <button aria-label="Remove" onClick={() => setItems((p) => p.filter((x) => x.id !== it.id))} className="grid h-9 w-9 place-items-center rounded-full text-red-600 hover:bg-red-50"><Trash2 size={16} /></button>
          </div>
        </li>
      ))}
    </ul>
  );
}

function Status({ state }: { state: { kind: "idle" | "busy" | "ok" | "err"; msg?: string } }) {
  if (state.kind === "ok") return <div className="mt-4 flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"><CheckCircle2 size={18} />{state.msg}</div>;
  if (state.kind === "err") return <div className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{state.msg}</div>;
  return null;
}

type St = { kind: "idle" | "busy" | "ok" | "err"; msg?: string };

function useRun() {
  const [st, setSt] = useState<St>({ kind: "idle" });
  const run = async (fn: () => Promise<string>) => {
    setSt({ kind: "busy" });
    try {
      const msg = await fn();
      setSt({ kind: "ok", msg });
    } catch (e) {
      setSt({ kind: "err", msg: e instanceof Error ? e.message : "Something went wrong." });
    }
  };
  return [st, run] as const;
}

function Btn({ busy, disabled, onClick, children }: { busy: boolean; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button className={PRIMARY} disabled={busy || disabled} onClick={onClick}>
      {busy ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
      {busy ? "Working…" : children}
    </button>
  );
}

/* ------------------------------------------------------------ Image → PDF */
async function loadImage(file: File) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const ctx = c.getContext("2d")!;
    const png = file.type === "image/png";
    if (!png) {
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, c.width, c.height);
    }
    ctx.drawImage(img, 0, 0);
    return { data: c.toDataURL(png ? "image/png" : "image/jpeg", 0.92), fmt: (png ? "PNG" : "JPEG") as "PNG" | "JPEG", w: c.width, h: c.height };
  } finally {
    URL.revokeObjectURL(url);
  }
}

function ImageTool() {
  const [items, setItems] = useState<Item[]>([]);
  const [size, setSize] = useState<"a4" | "letter" | "fit">("a4");
  const [orient, setOrient] = useState<"auto" | "p" | "l">("auto");
  const [margin, setMargin] = useState(10);
  const [st, run] = useRun();

  const add = (files: File[]) => setItems((p) => [...p, ...files.map((f) => ({ id: uid(), file: f, url: URL.createObjectURL(f) }))]);

  const make = () =>
    run(async () => {
      let pdf: jsPDF | null = null;
      for (let i = 0; i < items.length; i++) {
        const im = await loadImage(items[i].file);
        let pw: number, ph: number;
        if (size === "fit") {
          const k = 25.4 / 96;
          const scale = Math.min(1, 420 / Math.max(im.w * k, im.h * k));
          pw = im.w * k * scale + margin * 2;
          ph = im.h * k * scale + margin * 2;
        } else {
          [pw, ph] = size === "a4" ? [210, 297] : [215.9, 279.4];
          const land = orient === "l" || (orient === "auto" && im.w > im.h);
          if (land) [pw, ph] = [ph, pw];
        }
        const o = pw > ph ? "l" : "p";
        if (!pdf) pdf = new jsPDF({ unit: "mm", format: [pw, ph], orientation: o, compress: true });
        else pdf.addPage([pw, ph], o);
        const aw = pw - margin * 2;
        const ah = ph - margin * 2;
        const r = Math.min(aw / im.w, ah / im.h);
        const w = im.w * r;
        const h = im.h * r;
        pdf.addImage(im.data, im.fmt, (pw - w) / 2, (ph - h) / 2, w, h, undefined, "FAST");
      }
      download(pdf!.output("blob"), "paperflow-images.pdf");
      return `Done — ${items.length} image${items.length > 1 ? "s" : ""} saved as PDF.`;
    });

  return (
    <div>
      <Drop accept="image/*" multiple onFiles={add} label="Add images (JPG, PNG, WebP…)" />
      <FileList items={items} setItems={setItems} kind="image" />
      <div className="mt-8 grid gap-6 rounded-3xl border border-black/10 bg-white/70 p-5 sm:grid-cols-3 sm:p-6">
        <Opt label="Page size"><Seg value={size} onChange={setSize} options={[["a4", "A4"], ["letter", "Letter"], ["fit", "Fit image"]]} /></Opt>
        <Opt label="Orientation"><Seg value={orient} onChange={setOrient} options={[["auto", "Auto"], ["p", "Portrait"], ["l", "Landscape"]]} /></Opt>
        <Opt label="Margin"><Seg value={margin} onChange={setMargin} options={[[0, "None"], [10, "Small"], [20, "Large"]]} /></Opt>
      </div>
      <div className="mt-6"><Btn busy={st.kind === "busy"} disabled={!items.length} onClick={make}>Create PDF</Btn></div>
      <Status state={st} />
    </div>
  );
}

/* ------------------------------------------------------------- Text → PDF */
function TextTool() {
  const [title, setTitle] = useState("My Document");
  const [text, setText] = useState("# Welcome to PAPERFLOW\nWrite or paste your text here. Lines starting with '# ' become headings.\n\nEach blank line makes a new paragraph. Long lines wrap automatically and the document flows onto new pages as needed.\n\n# Why PAPERFLOW?\nIt's private, free and works right in your browser.");
  const [font, setFont] = useState<"helvetica" | "times" | "courier">("helvetica");
  const [fs, setFs] = useState(12);
  const [size, setSize] = useState<"a4" | "letter">("a4");
  const [nums, setNums] = useState(true);
  const [st, run] = useRun();

  const make = () =>
    run(async () => {
      const doc = new jsPDF({ unit: "mm", format: size });
      const pw = doc.internal.pageSize.getWidth();
      const ph = doc.internal.pageSize.getHeight();
      const m = 20;
      const pt = 0.3528;
      let y = m;
      const ensure = (h: number) => {
        if (y + h > ph - m) {
          doc.addPage();
          y = m;
        }
      };
      const write = (str: string, f: "normal" | "bold", size: number, gap = 1.45) => {
        doc.setFont(font, f);
        doc.setFontSize(size);
        const lh = size * pt * gap;
        (doc.splitTextToSize(str, pw - m * 2) as string[]).forEach((ln) => {
          ensure(lh);
          doc.text(ln, m, y + size * pt);
          y += lh;
        });
      };
      if (title.trim()) {
        write(title.trim(), "bold", fs + 10, 1.3);
        doc.setDrawColor(255, 77, 28);
        doc.setLineWidth(0.8);
        doc.line(m, y + 1, m + 24, y + 1);
        y += 8;
      }
      for (const raw of text.split("\n")) {
        if (!raw.trim()) {
          y += fs * pt * 0.9;
        } else if (raw.startsWith("# ")) {
          y += 3;
          write(raw.slice(2), "bold", fs + 5, 1.4);
          y += 1;
        } else write(raw, "normal", fs);
      }
      if (nums) {
        const n = doc.getNumberOfPages();
        for (let i = 1; i <= n; i++) {
          doc.setPage(i);
          doc.setFont(font, "normal");
          doc.setFontSize(9);
          doc.setTextColor(140);
          doc.text(`${i} / ${n}`, pw / 2, ph - 10, { align: "center" });
        }
      }
      download(doc.output("blob"), slug(title) + ".pdf");
      return "Done — your text PDF has been saved.";
    });

  return (
    <div>
      <div className="grid gap-4">
        <Opt label="Title (optional)"><input className={INPUT} value={title} onChange={(e) => setTitle(e.target.value)} /></Opt>
        <Opt label="Content">
          <textarea className={INPUT + " min-h-[280px] font-mono leading-relaxed"} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type or paste your text…" />
          <div className="mt-1.5 text-xs text-black/45">{text.length.toLocaleString()} characters · Latin characters only</div>
        </Opt>
      </div>
      <div className="mt-6 grid gap-6 rounded-3xl border border-black/10 bg-white/70 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-4">
        <Opt label="Font"><Seg value={font} onChange={setFont} options={[["helvetica", "Sans"], ["times", "Serif"], ["courier", "Mono"]]} /></Opt>
        <Opt label="Font size"><Seg value={fs} onChange={setFs} options={[[10, "10"], [12, "12"], [14, "14"], [16, "16"]]} /></Opt>
        <Opt label="Page"><Seg value={size} onChange={setSize} options={[["a4", "A4"], ["letter", "Letter"]]} /></Opt>
        <Opt label="Page numbers"><Seg value={nums ? 1 : 0} onChange={(v) => setNums(v === 1)} options={[[1, "On"], [0, "Off"]]} /></Opt>
      </div>
      <div className="mt-6"><Btn busy={st.kind === "busy"} disabled={!text.trim()} onClick={make}>Create PDF</Btn></div>
      <Status state={st} />
    </div>
  );
}

/* ----------------------------------------------------------------- Merge */
async function addPdfs(files: File[]): Promise<Item[]> {
  return Promise.all(
    files.map(async (f) => {
      let pages: number | undefined;
      try {
        pages = (await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true })).getPageCount();
      } catch {
        /* ignore */
      }
      return { id: uid(), file: f, pages };
    })
  );
}

function MergeTool() {
  const [items, setItems] = useState<Item[]>([]);
  const [st, run] = useRun();
  const make = () =>
    run(async () => {
      const out = await PDFDocument.create();
      for (const it of items) {
        const src = await PDFDocument.load(await it.file.arrayBuffer(), { ignoreEncryption: true });
        (await out.copyPages(src, src.getPageIndices())).forEach((p) => out.addPage(p));
      }
      const bytes = await out.save();
      download(new Blob([bytes as BlobPart], { type: "application/pdf" }), "paperflow-merged.pdf");
      return `Done — merged ${items.length} files into ${out.getPageCount()} pages.`;
    });
  const total = items.reduce((a, i) => a + (i.pages || 0), 0);
  return (
    <div>
      <Drop accept=".pdf" multiple onFiles={async (f) => { const n = await addPdfs(f); setItems((p) => [...p, ...n]); }} label="Add PDF files" />
      <FileList items={items} setItems={setItems} kind="pdf" />
      {items.length > 0 && <div className="mt-3 text-sm text-black/50">{items.length} files · {total} pages · use the arrows to set the order</div>}
      <div className="mt-6"><Btn busy={st.kind === "busy"} disabled={items.length < 2} onClick={make}>Merge PDFs</Btn></div>
      {items.length === 1 && <div className="mt-3 text-sm text-black/50">Add at least one more PDF to merge.</div>}
      <Status state={st} />
    </div>
  );
}

/* ----------------------------------------------------------------- Split */
function parseRange(str: string, n: number): number[] {
  const set = new Set<number>();
  for (const part of str.split(",").map((x) => x.trim()).filter(Boolean)) {
    const m = part.match(/^(\d*)\s*-\s*(\d*)$/);
    if (m) {
      const a = m[1] ? parseInt(m[1]) : 1;
      const b = m[2] ? parseInt(m[2]) : n;
      for (let i = Math.min(a, b); i <= Math.max(a, b); i++) if (i >= 1 && i <= n) set.add(i);
    } else if (/^\d+$/.test(part)) {
      const v = parseInt(part);
      if (v >= 1 && v <= n) set.add(v);
    } else throw new Error(`Couldn't understand “${part}”. Use ranges like 1-3, 5, 8-`);
  }
  return Array.from(set).sort((a, b) => a - b);
}

function SplitTool() {
  const [items, setItems] = useState<Item[]>([]);
  const [range, setRange] = useState("1");
  const [mode, setMode] = useState<"keep" | "remove">("keep");
  const [st, run] = useRun();
  const it = items[0];
  const make = () =>
    run(async () => {
      const src = await PDFDocument.load(await it.file.arrayBuffer(), { ignoreEncryption: true });
      const n = src.getPageCount();
      const sel = parseRange(range, n);
      const keep = mode === "keep" ? sel : src.getPageIndices().map((i) => i + 1).filter((p) => !sel.includes(p));
      if (!keep.length) throw new Error("No pages would be left. Adjust your range.");
      const out = await PDFDocument.create();
      (await out.copyPages(src, keep.map((p) => p - 1))).forEach((p) => out.addPage(p));
      download(new Blob([(await out.save()) as BlobPart], { type: "application/pdf" }), it.file.name.replace(/\.pdf$/i, "") + "-extract.pdf");
      return `Done — new PDF has ${keep.length} page${keep.length > 1 ? "s" : ""}.`;
    });
  return (
    <div>
      {!it ? (
        <Drop accept=".pdf" onFiles={async (f) => { const n = await addPdfs(f); setItems(n); setRange(n[0]?.pages ? `1-${n[0].pages}` : "1"); }} label="Choose a PDF" />
      ) : (
        <>
          <FileList items={items} setItems={setItems} kind="pdf" />
          <div className="mt-6 grid gap-6 rounded-3xl border border-black/10 bg-white/70 p-5 sm:grid-cols-2 sm:p-6">
            <Opt label="Mode"><Seg value={mode} onChange={setMode} options={[["keep", "Keep pages"], ["remove", "Remove pages"]]} /></Opt>
            <Opt label={`Pages${it.pages ? ` (1–${it.pages})` : ""}`}>
              <input className={INPUT} value={range} onChange={(e) => setRange(e.target.value)} placeholder="e.g. 1-3, 5, 8-" />
            </Opt>
          </div>
          <div className="mt-6"><Btn busy={st.kind === "busy"} disabled={!range.trim()} onClick={make}>{mode === "keep" ? "Extract pages" : "Remove pages"}</Btn></div>
        </>
      )}
      <Status state={st} />
    </div>
  );
}

/* ------------------------------------------------------------------ Page */
export function ToolPage({ id }: { id: string }) {
  const tool = TOOLS.find((t) => t.id === id) ?? TOOLS[0];
  const Body = { image: ImageTool, text: TextTool, merge: MergeTool, split: SplitTool }[tool.id as "image"] ?? ImageTool;
  return (
    <div className="mx-auto max-w-3xl px-4 pb-8 pt-8 sm:px-6 sm:pt-12">
      <a href="#/tools" className="inline-flex items-center gap-1.5 text-sm font-medium text-black/55 hover:text-black"><ArrowLeft size={16} /> All tools</a>
      <div className="mt-5 flex items-center gap-4">
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[#111] text-white"><tool.icon size={26} /></div>
        <div>
          <h1 className="font-['Space_Grotesk'] text-3xl font-bold tracking-[-0.03em] sm:text-5xl">{tool.name}</h1>
          <p className="mt-1 text-black/55">{tool.desc}</p>
        </div>
      </div>
      <div className="mt-8"><Body key={tool.id} /></div>
      <div className="mt-10 flex flex-wrap gap-2">
        {TOOLS.filter((t) => t.id !== tool.id).map((t) => (
          <a key={t.id} href={`#/tool/${t.id}`} className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white/60 px-4 py-2 text-sm font-medium hover:border-black"><t.icon size={15} /> {t.name}</a>
        ))}
      </div>
    </div>
  );
}
