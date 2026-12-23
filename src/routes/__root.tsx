import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  retainSearchParams,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Toaster } from "@/components/ui/sonner";
import { I18nProvider } from "@/i18n/context";
import { isRtl, toLang, type Lang } from "@/i18n/key";
import { loadDict } from "@/i18n/load";

const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");if(t==="light")document.documentElement.classList.remove("dark")}catch(e){}`;

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  // The language is part of the URL (?lang=fa) and follows the visitor from page to page.
  validateSearch: (search: Record<string, unknown>): { lang?: Lang } => {
    const raw = search["lang"];
    return typeof raw === "string" && raw ? { lang: toLang(raw) } : {};
  },
  search: { middlewares: [retainSearchParams(["lang"])] },
  loaderDeps: ({ search }) => ({ lang: search.lang }),
  loader: ({ deps }) => loadDict(deps.lang ?? "en", "core"),
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Melika Bahmanabadi | AI Engineer" },
      {
        name: "description",
        content:
          "AI Engineer building intelligent, real-world products: AI agents, LLM applications, computer vision and complete software solutions.",
      },
      { name: "author", content: "Melika Bahmanabadi" },
      { name: "theme-color", content: "#0a1330" },
      { property: "og:site_name", content: "Melika Bahmanabadi" },
      { property: "og:title", content: "Melika Bahmanabadi | AI Engineer" },
      {
        property: "og:description",
        content:
          "AI Engineer building intelligent, real-world products: AI agents, LLM applications, computer vision and complete software solutions.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..600;1,9..144,300..600&family=Manrope:wght@300..700&family=JetBrains+Mono:wght@400;500&family=Vazirmatn:wght@300..800&display=swap",
      },
      { rel: "icon", href: `${import.meta.env.BASE_URL}favicon.svg`, type: "image/svg+xml" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const lang = useRouterState({ select: (state) => toLang((state.location.search as Record<string, unknown>)["lang"]) });
  return (
    <html lang={lang} dir={isRtl(lang) ? "rtl" : "ltr"} className="dark" suppressHydrationWarning>
      <head>
        <HeadContent />
        {/* Apply the saved theme before first paint. Dark is the default. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {/* Without JavaScript nothing can reveal on scroll, so show everything. */}
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const dict = Route.useLoaderData();
  const { lang } = Route.useSearch();
  const navigate = Route.useNavigate();

  // Keeps <html lang dir> right when the page was not rendered on a server (the static copy).
  useEffect(() => {
    const current = lang ?? "en";
    document.documentElement.lang = current;
    document.documentElement.dir = isRtl(current) ? "rtl" : "ltr";
  }, [lang]);

  // A returning visitor with no language in the link gets the one they chose last time.
  useEffect(() => {
    if (lang) return;
    try {
      const saved = toLang(localStorage.getItem("lang"));
      if (saved !== "en") void navigate({ to: ".", search: (prev) => ({ ...prev, lang: saved }), replace: true, resetScroll: false });
    } catch {
      /* storage unavailable: stay in English */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <I18nProvider lang={lang ?? "en"} dict={dict}>
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
      <Toaster position="bottom-center" />
    </QueryClientProvider>
    </I18nProvider>
  );
}
