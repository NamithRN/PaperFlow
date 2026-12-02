import type { Template } from "./types";
import { docTypes } from "./docTypes";
import { styles } from "./styles";

// Interleave so that every document type appears in every style.
export const templates: Template[] = (() => {
  const list: Template[] = [];
  let n = 1;
  for (let i = 0; i < styles.length; i++) {
    for (let j = 0; j < docTypes.length; j++) {
      const st = styles[(i + j) % styles.length];
      const ty = docTypes[j];
      list.push({ id: `${ty.id}-${st.id}`, no: n++, name: `${st.name} ${ty.short}`, typeId: ty.id, styleId: st.id });
    }
  }
  return list;
})();

export const getTemplate = (id: string) => templates.find((t) => t.id === id);
