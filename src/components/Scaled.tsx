import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useWidth } from "../lib/hooks";

/** Renders children at natural size and scales them to fit the container width. */
export function Scaled({ width, height, crop, children }: { width: number; height: number; crop?: boolean; children: ReactNode }) {
  const [ref, w] = useWidth<HTMLDivElement>();
  const inner = useRef<HTMLDivElement>(null);
  const [ih, setIh] = useState(height);

  useLayoutEffect(() => {
    const el = inner.current;
    if (!el) return;
    setIh(el.offsetHeight);
    const ro = new ResizeObserver(() => setIh(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale = w ? w / width : 0;
  const boxH = (crop ? height : ih) * scale;
  const breaks = crop ? 0 : Math.max(0, Math.ceil(ih / height - 0.01) - 1);

  return (
    <div ref={ref} style={{ width: "100%", height: boxH, position: "relative", overflow: "hidden" }}>
      <div
        ref={inner}
        style={{ width, position: "absolute", top: 0, left: 0, transform: `scale(${scale})`, transformOrigin: "top left", visibility: w ? "visible" : "hidden" }}
      >
        {children}
      </div>
      {Array.from({ length: breaks }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: 0, right: 0, top: (i + 1) * height * scale, borderTop: "2px dashed rgba(255,77,28,0.7)" }}>
          <span style={{ position: "absolute", right: 6, top: 3, fontSize: 10, fontWeight: 600, color: "#ff4d1c", background: "rgba(255,255,255,0.9)", padding: "1px 6px", borderRadius: 99 }}>
            Page {i + 2}
          </span>
        </div>
      ))}
    </div>
  );
}
