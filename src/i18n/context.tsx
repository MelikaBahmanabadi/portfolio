import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";

import { keyOf, type Dict, type Lang } from "./key";

type I18n = { lang: Lang; dict: Dict };

const I18nContext = createContext<I18n>({ lang: "en", dict: {} });

export function I18nProvider({ lang, dict, children }: I18n & { children: ReactNode }) {
  const value = useMemo(() => ({ lang, dict }), [lang, dict]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/** Adds a second dictionary (the case-study text) below the root one. */
export function ExtraDict({ dict, children }: { dict: Dict; children: ReactNode }) {
  const parent = useContext(I18nContext);
  const value = useMemo(() => ({ lang: parent.lang, dict: { ...parent.dict, ...dict } }), [parent, dict]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/** t(english) returns the text in the visitor's language, or the English when none exists. */
export function useT() {
  const { dict } = useContext(I18nContext);
  return useCallback((text: string) => dict[keyOf(text)] ?? text, [dict]);
}

export function useLang(): Lang {
  return useContext(I18nContext).lang;
}

/** Renders "plain *emphasised* plain" with the starred part in an <em>. */
export function Emph({ text, className }: { text: string; className?: string }) {
  const parts = text.split("*");
  return (
    <>
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <em key={index} className={className}>
            {part}
          </em>
        ) : (
          part
        ),
      )}
    </>
  );
}
