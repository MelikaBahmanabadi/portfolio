<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- **Content is data.** Profile, services and projects live in `src/data/*`; pages render from them. Why: the home page, case studies, résumé page and résumé PDF must never disagree.
- **Only verified facts.** Copy about Melika and her projects comes from her GitHub repositories and papers; unknown details (dates, degree titles, email, metrics) are omitted, not invented. Why: the portfolio's credibility depends on it.
- **Each demo is a module** under `src/demos/<name>/` (logic and data separate from the React view) with a thin route at `src/routes/demos.<slug>.tsx` wrapped in `DemoShell`. Why: demos stay independently maintainable.
- **Demos disclose what is real.** Every demo states whether results are live, recorded or simulated (`demoKind` in `src/data/projects.ts`, `ToneBadge` in the UI); simulated flows never claim to have sent or computed anything. Why: no fake AI.
- **Ported logic stays faithful.** Formulas and rules ported from a source repository cite the source file in a comment and are covered in `src/test/demo-rules.test.ts`. Why: a demo must behave like the product it represents.
- **Generated data files** (`src/demos/*/{menu,catalogue,exercises,results}.ts`) are produced from the source repositories; regenerate rather than hand-edit. Why: they mirror the repos.
- **Photos are CDN assets.** Images are `.asset.json` pointers under `src/assets/<group>/`, resolved with `image()` from `src/assets/images.ts`. Why: binaries stay out of the repository.
- **Theme tokens only.** Dark is the default theme, light is opt-in via the `dark` class on `<html>`; per-demo accents are `.theme-*` classes in `src/styles.css`. Why: both themes must work everywhere.
- **Plate models run client-side** with `onnxruntime-web/wasm`, loaded on demand; the WASM runtime comes from jsDelivr at the pinned version in `src/demos/plates/yolo.ts`, which must match `package.json`. Why: no server inference, and mismatched versions fail to load.
- **Project inquiries** are stored in `project_inquiries` through a server function and reported with `notifyOwner`; visitors never read that table. Why: every lead must reach the owner.
- **Translations are generated.** English in `src/data/*` and in `t("…")` / `msg("…")` calls is the source text; `bun scripts/i18n-translate.ts` fills `src/i18n/locales/<lang>.<group>.json`, keyed by `keyOf(english)`. The language is the `lang` search param on the root route, kept across links. Why: one source of truth, and a locale loads only when shown.
- **Right-to-left is first class.** Site components use logical classes (`ps-`, `ms-`, `start-`, `border-s`); demo interiors and the résumé keep their original language inside `dir="ltr"`. Why: Arabic and Persian mirror the layout.
- **One codebase, two hosts.** Lovable runs the full app; `PAGES_BUILD=1 VITE_STATIC_HOST=1` builds a client-rendered copy for GitHub Pages under `/portfolio/` (`.github/workflows/deploy-pages.yml`, `scripts/pages-*.ts`). Anything that needs a server checks `STATIC_HOST` from `src/lib/static-host.ts` and degrades honestly; asset and root-file URLs go through `assetUrl()` / `publicPath()`. Why: Pages serves files only.

