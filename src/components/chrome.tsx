import { useState } from "react";
import {
  User, Mail, Receipt, FileSignature, ShoppingBag, Award, FileText, ClipboardList, Megaphone, UtensilsCrossed,
  Menu as MenuIcon, X, ArrowUpRight, Heart,
} from "lucide-react";

export function Github({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.34.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
    </svg>
  );
}

export const ICONS: Record<string, typeof User> = {
  User, Mail, Receipt, FileSignature, ShoppingBag, Award, FileText, ClipboardList, Megaphone, UtensilsCrossed,
};

export const DEV = {
  name: "Namith RN",
  github: "https://github.com/NamithRN",
  portfolio: "https://namithrn.vercel.app/",
};

export function Logo({ size = 30, text = true }: { size?: number; text?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
        <rect width="64" height="64" rx="15" fill="#111" />
        <path d="M19 11h20l11 11v31H19z" fill="#f6f4ee" />
        <path d="M39 11v11h11" fill="#ff4d1c" />
        <path d="M26 32h18M26 39h18M26 46h10" stroke="#111" strokeWidth="3" strokeLinecap="round" />
      </svg>
      {text && <span className="font-['Space_Grotesk'] text-[17px] font-bold tracking-[0.14em] text-[#111]">PAPERFLOW</span>}
    </span>
  );
}

export function Nav({ current }: { current: string }) {
  const [open, setOpen] = useState(false);
  const links = [
    { href: "#/templates", label: "Templates", active: current === "/templates" },
    { href: "#/tools", label: "PDF Tools", active: current === "/tools" || current.startsWith("/tool/") },
    { href: "#/about", label: "About", active: current === "/about" },
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-black/10 bg-[#f6f4ee]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <a href="#/" aria-label="PAPERFLOW home" onClick={() => setOpen(false)}>
          <Logo />
        </a>
        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className={`rounded-full px-4 py-2 text-sm font-medium transition ${l.active ? "bg-[#111] text-white" : "text-black/70 hover:bg-black/5"}`}>
              {l.label}
            </a>
          ))}
          <a href={DEV.github} target="_blank" rel="noreferrer" className="ml-2 inline-flex items-center gap-2 rounded-full border border-black/15 px-4 py-2 text-sm font-medium transition hover:bg-black hover:text-white">
            <Github size={16} /> GitHub
          </a>
        </nav>
        <button className="grid h-10 w-10 place-items-center rounded-full border border-black/15 md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <X size={18} /> : <MenuIcon size={18} />}
        </button>
      </div>
      {open && (
        <div className="border-t border-black/10 bg-[#f6f4ee] px-4 pb-4 pt-2 md:hidden">
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className={`block rounded-xl px-4 py-3 text-base font-medium ${l.active ? "bg-[#111] text-white" : "text-black/80"}`}>
              {l.label}
            </a>
          ))}
          <a href={DEV.github} target="_blank" rel="noreferrer" className="mt-1 flex items-center gap-2 rounded-xl px-4 py-3 text-base font-medium text-black/80">
            <Github size={18} /> GitHub <ArrowUpRight size={14} />
          </a>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-24 bg-[#111] text-[#f6f4ee]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          <div className="max-w-sm">
            <span className="inline-flex items-center gap-2.5">
              <svg width="30" height="30" viewBox="0 0 64 64" aria-hidden>
                <rect width="64" height="64" rx="15" fill="#f6f4ee" />
                <path d="M19 11h20l11 11v31H19z" fill="#111" />
                <path d="M39 11v11h11" fill="#ff4d1c" />
              </svg>
              <span className="font-['Space_Grotesk'] text-lg font-bold tracking-[0.14em]">PAPERFLOW</span>
            </span>
            <p className="mt-4 text-sm leading-relaxed text-white/60">
              A minimal, open-source PDF studio. Everything runs in your browser — your documents never leave your device.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-10 text-sm sm:gap-16">
            <div>
              <div className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-white/40">Explore</div>
              <ul className="space-y-2 text-white/80">
                <li><a className="hover:text-[#ff4d1c]" href="#/templates">Templates</a></li>
                <li><a className="hover:text-[#ff4d1c]" href="#/tools">PDF Tools</a></li>
                <li><a className="hover:text-[#ff4d1c]" href="#/about">About</a></li>
              </ul>
            </div>
            <div>
              <div className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-white/40">Developer</div>
              <ul className="space-y-2 text-white/80">
                <li><a className="inline-flex items-center gap-1 hover:text-[#ff4d1c]" href={DEV.github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={13} /></a></li>
                <li><a className="inline-flex items-center gap-1 hover:text-[#ff4d1c]" href={DEV.portfolio} target="_blank" rel="noreferrer">Portfolio <ArrowUpRight size={13} /></a></li>
              </ul>
            </div>
          </div>
        </div>
        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-sm text-white/50 sm:flex-row sm:items-center">
          <span className="inline-flex items-center gap-1.5">
            Designed &amp; built with <Heart size={14} className="fill-[#ff4d1c] text-[#ff4d1c]" /> by{" "}
            <a href={DEV.portfolio} target="_blank" rel="noreferrer" className="font-semibold text-white hover:text-[#ff4d1c]">{DEV.name}</a>
          </span>
          <span>Open source · MIT License · © {new Date().getFullYear()} PAPERFLOW</span>
        </div>
      </div>
    </footer>
  );
}
