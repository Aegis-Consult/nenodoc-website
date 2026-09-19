import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { ContentRow } from "./cms.functions";

export type ContentMap = Record<string, { en: string; fr: string }>;
export const PREVIEW_KEY = "nenodoc-cms-preview";

export const toContentMap = (rows: ContentRow[] | undefined): ContentMap =>
  Object.fromEntries((rows ?? []).map(row => [`${row.page_slug}.${row.section}.${row.field}`, { en: row.value_en, fr: row.value_fr }]));

const ContentContext = createContext<{ map: ContentMap; preview: boolean }>({ map: {}, preview: false });

export function ContentProvider({ map, children }: { map: ContentMap; children: ReactNode }) {
  const [overrides, setOverrides] = useState<ContentMap | null>(null);
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(PREVIEW_KEY);
      if (raw) setOverrides(JSON.parse(raw) as ContentMap);
    } catch { /* preview overrides are optional */ }
  }, []);
  return <ContentContext.Provider value={{ map: overrides ? { ...map, ...overrides } : map, preview: !!overrides }}>{children}</ContentContext.Provider>;
}

export const useContentMap = () => useContext(ContentContext);

/** Approved copy for a key, falling back to the value written in the page. */
export function useCopy(key: string, fallback: string, language: "EN" | "FR" = "EN") {
  const { map } = useContentMap();
  const entry = map[key];
  if (!entry) return fallback;
  const value = language === "FR" ? entry.fr || entry.en : entry.en;
  return value || fallback;
}
