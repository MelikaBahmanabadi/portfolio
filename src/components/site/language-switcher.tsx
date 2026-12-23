import { getRouteApi } from "@tanstack/react-router";
import { Check, Languages } from "lucide-react";

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useLang, useT } from "@/i18n/context";
import { LANGS, LANG_NAMES, isRtl, type Lang } from "@/i18n/key";

const root = getRouteApi("__root__");

/** The language lives in the URL (?lang=fa) and is remembered in the browser. */
export function LanguageSwitcher() {
  const lang = useLang();
  const t = useT();
  const navigate = root.useNavigate();

  function choose(next: Lang) {
    try {
      localStorage.setItem("lang", next);
    } catch {
      /* private mode: the choice simply is not remembered */
    }
    void navigate({ to: ".", search: (prev) => ({ ...prev, lang: next }), replace: true, resetScroll: false });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t("Change language")}
          className="inline-flex h-10 items-center gap-1.5 rounded-full px-2.5 text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
        >
          <Languages className="size-4.5" />
          <span className="font-mono text-xs uppercase">{lang}</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-40">
        {LANGS.map((code) => (
          <DropdownMenuItem key={code} lang={code} dir={isRtl(code) ? "rtl" : "ltr"} onSelect={() => choose(code)} className="justify-between gap-6">
            {LANG_NAMES[code]}
            {code === lang && <Check className="size-4 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
