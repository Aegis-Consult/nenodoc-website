import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { ContentRow } from "./cms.functions";

export type ContentMap = Record<string, { en: string; fr: string }>;
export const PREVIEW_KEY = "nenodoc-cms-preview";

export const toContentMap = (rows: ContentRow[] | undefined): ContentMap =>
  Object.fromEntries(
    (rows ?? []).map((row) => [
      `${row.page_slug}.${row.section}.${row.field}`,
      { en: row.value_en, fr: row.value_fr },
    ]),
  );

const ContentContext = createContext<{ map: ContentMap; preview: boolean }>({
  map: {},
  preview: false,
});

export const PREVIEW_READY = "nenodoc-preview-ready";
export const PREVIEW_CONTENT = "nenodoc-preview-content";

export function ContentProvider({ map, children }: { map: ContentMap; children: ReactNode }) {
  const [overrides, setOverrides] = useState<ContentMap | null>(null);
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(PREVIEW_KEY);
      if (raw) setOverrides(JSON.parse(raw) as ContentMap);
    } catch {
      /* preview overrides are optional */
    }
  }, []);

  // Live preview: an admin dashboard hosting this page in an iframe pushes draft copy in.
  useEffect(() => {
    if (typeof window === "undefined" || window.parent === window) return;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const payload = event.data as { type?: string; map?: ContentMap } | null;
      if (payload?.type === PREVIEW_CONTENT) setOverrides(payload.map ?? {});
    };
    window.addEventListener("message", onMessage);
    window.parent.postMessage({ type: PREVIEW_READY }, window.location.origin);
    return () => window.removeEventListener("message", onMessage);
  }, []);
  return (
    <ContentContext.Provider
      value={{ map: overrides ? { ...map, ...overrides } : map, preview: !!overrides }}
    >
      {children}
    </ContentContext.Provider>
  );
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
