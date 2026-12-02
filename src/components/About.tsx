import { ArrowUpRight } from "lucide-react";
import { DEV, Github } from "./chrome";

export function About() {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-8 pt-12 sm:px-6 sm:pt-20">
      <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#ff4d1c]">About</div>
      <h1 className="mt-3 font-['Space_Grotesk'] text-4xl font-bold leading-[1] tracking-[-0.04em] sm:text-6xl">Paper, without the friction.</h1>
      <div className="mt-8 space-y-5 text-lg leading-relaxed text-black/65">
        <p>PAPERFLOW is a minimal, open-source PDF studio. It brings together 60 carefully designed templates across ten document types and a small set of tools for the PDF jobs everyone needs: converting images, writing text, merging and splitting.</p>
        <p>Everything happens locally in your browser. There are no accounts, no uploads and no watermarks — your résumé, invoices and contracts never leave your device.</p>
        <p>Templates are built from six design systems — Swiss, Noir, Aurora, Editorial, Terminal and Meridian — and can be recoloured with any accent you like.</p>
      </div>

      <div className="mt-12 rounded-3xl border border-black/10 bg-white p-6 sm:p-8">
        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-black/40">Developer</div>
        <div className="mt-2 font-['Space_Grotesk'] text-3xl font-bold tracking-tight">{DEV.name}</div>
        <p className="mt-2 text-black/55">Designer-developer building calm, useful, open-source tools for the web.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={DEV.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#111] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#ff4d1c]"><Github size={16} /> GitHub</a>
          <a href={DEV.portfolio} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-black/20 px-6 py-3 text-sm font-semibold transition hover:border-black">Portfolio <ArrowUpRight size={15} /></a>
        </div>
      </div>
    </div>
  );
}
