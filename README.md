# [![PAPERFLOW — Paper, made effortless. Open the PDF studio.](docs/paperflow.svg)](https://paperfloww.vercel.app/)

<p align="center">
  <strong>PAPERFLOW is a free, open-source PDF studio for your browser.</strong><br>
  Create, convert, merge and split PDFs. No sign-up, uploads or watermarks.
</p>

<p align="center">
  <a href="https://paperfloww.vercel.app/"><strong>Open studio ↗</strong></a> &emsp;
  <a href="https://paperfloww.vercel.app/#/templates">All 60 templates</a> &emsp;
  <a href="#pdf-tools">PDF tools</a> &emsp;
  <a href="docs/studio-receipt.pdf">Sample PDF</a> &emsp;
  <a href="#run-locally">Run locally</a>
</p>

<details>
<summary><strong>Make the $0.00 receipt from the cover</strong></summary>

Open [Terminal Receipt](https://paperfloww.vercel.app/#/t/receipt-terminal), the template behind the [sample PDF](docs/studio-receipt.pdf). Use a private window if you already have a receipt draft.

1. Set **Store name** to `STUDIO RECEIPT`, **Currency symbol** to `$` and **Tax %** to `0`.
2. Replace **Items** with these lines. Each row is `Item | Quantity | Unit price`.

```text
Templates | 60 | 0
PDF tools | 4 | 0
File uploads | 0 | 0
Watermarks | 0 | 0
```

Add `Espresso | 2 | 3.50` on a new line and watch the total jump to **$7.00**. Remove the coffees, pick a colour and select **Download PDF**.

</details>

## The template drawer

Each of the **10 document types** comes in **six styles**. Pick a preview to open it in the editor.

<p align="center">
  <a href="https://paperfloww.vercel.app/#/t/resume-swiss"><img src="docs/resume-swiss.webp" width="32%" alt="Edit a Swiss résumé"></a>
  <a href="https://paperfloww.vercel.app/#/t/invoice-noir"><img src="docs/invoice-noir.webp" width="32%" alt="Edit a Noir invoice"></a>
  <a href="https://paperfloww.vercel.app/#/t/flyer-aurora"><img src="docs/flyer-aurora.webp" width="32%" alt="Edit an Aurora event flyer"></a><br>
  <a href="https://paperfloww.vercel.app/#/t/menu-editorial"><img src="docs/menu-editorial.webp" width="32%" alt="Edit an Editorial menu"></a>
  <a href="https://paperfloww.vercel.app/#/t/receipt-terminal"><img src="docs/receipt-terminal.webp" width="32%" alt="Edit a Terminal receipt"></a>
  <a href="https://paperfloww.vercel.app/#/t/report-meridian"><img src="docs/report-meridian.webp" width="32%" alt="Edit a Meridian report or proposal"></a>
</p>

**Also in the drawer:** [Cover letter](https://paperfloww.vercel.app/#/t/cover-swiss) · [Quotation](https://paperfloww.vercel.app/#/t/quote-noir) · [Certificate](https://paperfloww.vercel.app/#/t/certificate-editorial) · [Meeting minutes](https://paperfloww.vercel.app/#/t/minutes-meridian)

Change **Full name** on the Swiss résumé, then switch to **Meridian**. Your initials appear in a sidebar and the rest of your draft stays intact. Pick an accent colour, check the live preview (**Preview** on mobile) and select **Download PDF**.

## PDF tools

| Open a tool | What to try |
| :--- | :--- |
| [Image&nbsp;→&nbsp;PDF](https://paperfloww.vercel.app/#/tool/image) | Reorder scans, set margins and choose A4, Letter or Fit image. |
| [Text&nbsp;→&nbsp;PDF](https://paperfloww.vercel.app/#/tool/text) | Use `# Heading` for section titles and add page numbers. Latin script only. |
| [Merge&nbsp;PDFs](https://paperfloww.vercel.app/#/tool/merge) | Put a cover letter before a résumé and save both as one PDF. |
| [Split&nbsp;/&nbsp;Extract](https://paperfloww.vercel.app/#/tool/split) | Keep or remove page ranges. In `1-3, 5, 8-`, `8-` means page 8 onward. |

**Need selectable text?** Use **Text → PDF**. Template exports capture the layout at 2× resolution and embed each page as an image.

## What stays on your device

A link like [#/t/menu-editorial](https://paperfloww.vercel.app/#/t/menu-editorial) shares the design, not your dishes or prices. To share a finished menu, send the downloaded PDF.

- The editor saves one draft and accent per document type in your browser’s `localStorage`. Clearing site data removes those drafts.
- The tools process files in the current tab. PAPERFLOW loads fonts from Google Fonts, but sends no document content to a server.

## Run locally

Use Node.js 22.12 or newer and npm. No API keys or database required.

```sh
git clone https://github.com/NamithRN/PaperFlow.git
cd PaperFlow
npm ci
npm run dev
```

Open the URL Vite prints. `npm run build` bundles the app into a single `dist/index.html`. Run `npm run preview` to serve that build locally.

## Contribute

PAPERFLOW uses **React 19**, **TypeScript**, **Tailwind CSS 4** and **Vite 7**.

<details>
<summary><strong>How one new style creates ten templates</strong></summary>

1. Add a `StyleDef` with a unique ID to [styles.ts](src/lib/styles.ts). Reuse an existing layout to start.
2. [registry.ts](src/lib/registry.ts) pairs it with every document type in [docTypes.ts](src/lib/docTypes.ts). The editor URL is `#/t/{typeId}-{styleId}`.
3. Check the result in the [editor](src/components/Editor.tsx). The live preview and [PDF exporter](src/lib/pdf.tsx) both render [DocView](src/components/docs.tsx). The exporter uses `html2canvas-pro` and `jsPDF`.

For a new document type, define its fields, sample data and dimensions in [docTypes.ts](src/lib/docTypes.ts), choose a [registered icon](src/components/chrome.tsx) and add a renderer to [DocView](src/components/docs.tsx).

The [standalone tools](src/components/tools.tsx) use `jsPDF` for conversions and `pdf-lib` for page operations.

</details>

Have a template idea, a request for a new export option or a bug to report? [Open an issue](https://github.com/NamithRN/PaperFlow/issues).

For code changes, run `npx tsc --noEmit` and `npm run build`, then [open a pull request](https://github.com/NamithRN/PaperFlow/compare). Include a preview or sample PDF for visual changes.

---

<p align="center">
  Designed and built by <a href="https://github.com/NamithRN"><strong>Namith RN</strong></a> &nbsp;·&nbsp;
  <a href="https://namithrn.vercel.app/">Portfolio</a> &nbsp;·&nbsp;
  <a href="https://instagram.com/erasmus_invictus">Instagram</a><br>
  <sub>© 2026 PAPERFLOW · MIT</sub>
</p>
