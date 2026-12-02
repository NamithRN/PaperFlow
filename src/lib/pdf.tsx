import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import html2canvas from "html2canvas-pro";
import { jsPDF } from "jspdf";
import { DocView } from "../components/docs";
import { getType } from "./docTypes";
import type { Data } from "./types";

export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name.endsWith(".pdf") ? name : name + ".pdf";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export const slug = (t: string) =>
  (t || "document").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48) || "document";

/** Renders the template off-screen at full size and rasterises it into a multi-page PDF. */
export async function exportTemplatePdf(typeId: string, styleId: string, data: Data, accent: string | null, filename: string) {
  const [W, H] = getType(typeId).size;
  const host = document.createElement("div");
  host.style.cssText = "position:fixed;left:-30000px;top:0;pointer-events:none;";
  document.body.appendChild(host);
  const root = createRoot(host);
  try {
    flushSync(() => root.render(<DocView typeId={typeId} styleId={styleId} data={data} accent={accent} />));
    const el = host.firstElementChild as HTMLElement;
    void el.offsetHeight; // force layout so web fonts start loading
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    if (document.fonts?.ready) await document.fonts.ready;
    await new Promise((r) => setTimeout(r, 200));
    const pages = Math.max(1, Math.ceil(el.offsetHeight / H - 0.01));
    const total = pages * H;
    el.style.minHeight = total + "px";
    const bg = getComputedStyle(el).backgroundColor || "#ffffff";
    const scale = 2;
    const canvas = await html2canvas(el, { scale, backgroundColor: bg, width: W, height: total, windowWidth: W, logging: false, useCORS: true });

    const pw = W * 0.75;
    const ph = H * 0.75;
    const pdf = new jsPDF({ unit: "pt", format: [pw, ph], orientation: W > H ? "landscape" : "portrait", compress: true });
    pdf.setProperties({ title: filename, creator: "PAPERFLOW" });
    for (let i = 0; i < pages; i++) {
      const c = document.createElement("canvas");
      c.width = canvas.width;
      c.height = H * scale;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(canvas, 0, i * H * scale, canvas.width, H * scale, 0, 0, c.width, c.height);
      if (i > 0) pdf.addPage([pw, ph], W > H ? "landscape" : "portrait");
      pdf.addImage(c.toDataURL("image/jpeg", 0.93), "JPEG", 0, 0, pw, ph, undefined, "FAST");
    }
    download(pdf.output("blob"), filename);
  } finally {
    root.unmount();
    host.remove();
  }
}
