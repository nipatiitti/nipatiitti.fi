# nipatiitti.fi

Personal portfolio of Niilo Jaakkola. The goal is a site that showcases the peak of current web technology, is beautiful to view, and has code that is beautiful to read.

## Stack

- **Framework**: SvelteKit (Svelte 5, runes) on Cloudflare Workers via `@sveltejs/adapter-cloudflare`
- **Map tiles**: Maanmittauslaitos taustakartta vector tiles (keyed by `PUBLIC_MML_API_KEY` in `.env`, public by design; the key only keys the tilejson and tiles) plus the `sea_charts.pmtiles` nautical archive from `https://map.carta-polaris.fi` (the shared `map-tiles` R2 bucket; its CORS allowlist must carry this site's origins). The style is assembled in `src/lib/chart/style/`: `basemap.json` stays verbatim from carta-polaris and `restyle.ts` maps it onto the NDS palette (`palette.ts`, guarded by `restyle.test.ts`); the nautical layers live in `sea-layers.ts`, `soundings.ts`, `fairways.ts`, and `light-sectors.ts`. Map glyphs (`pnpm glyphs`) and the seamark sprite sheet (`pnpm sprites`) are committed self-hosted assets under `static/`
- **Styling**: Tailwind CSS v4 with the typography plugin
- **Database**: Drizzle ORM on Cloudflare D1 (binding `nipatiitti_fi`)
- **Auth**: better-auth with GitHub OAuth (planned, not yet wired)
- **Tooling**: TypeScript, pnpm, Prettier, Wrangler

## Commands

- `pnpm dev` starts the dev server
- `pnpm check` runs wrangler type checks and svelte-check. Run this before declaring any task done
- `pnpm lint` / `pnpm format` for Prettier
- `pnpm gen` regenerates `worker-configuration.d.ts` after any `wrangler.jsonc` change
- `pnpm glyphs` / `pnpm sprites` regenerate the committed map assets in `static/` (glyph PBFs from the Fontsource fonts, the recolored seamark sprite sheet). Rerun only when a font package updates or the sprite recolor changes
- `pnpm db:generate` writes SQL migrations from the schema (offline); `pnpm db:migrate` applies them to the remote D1 through wrangler. There is no local database: the D1 binding is `"remote": true`, so dev reads and writes production data through the wrangler login session
- `pnpm test` runs Vitest once (`pnpm test:unit` to watch). Component tests run in real Chromium via Playwright

## Working principles (ratified)

1. **KISS and DRY, always.** If code is written a second time, abstract it. Every component and file stays small, self contained, and has a single responsibility.
2. **Plan mode for anything non-trivial.** Ask clarifying questions and get direction before building. The user has specific ideas and makes the calls. Ideas, improvements, and pushback are welcome.
3. **Two pilots, one boat.** The user drives, the agent co-drives. Whenever context, docs, or resources are missing, stop and ask the user for them.
4. **Never assume API knowledge.** Order of truth: 1) MCP documentation tools, 2) ask the user for official docs, 3) web search for current information. Rummaging through `node_modules` is a last resort. Some things you might actually know, but always double check.
5. **Use the MCP tools, plugins, and skills** relevant to the task (Svelte MCP, Cloudflare MCP, project skills). If access to one is missing, stop and ask for access before continuing.
6. **Zero em dashes, ellipses, or mid-sentence breaks in UI and copy text.** Sentences stay short and impactful. Separate information with layout, HTML, and CSS, never by smooshing it into one text box with dots in the middle.

## Code conventions

- Svelte 5 runes only: `$state`, `$derived`, `$props`, `$effect`. No legacy stores, no `on:` directives, no `export let`.
- Run the `svelte-autofixer` MCP tool on every `.svelte` and `.svelte.ts` change until it reports clean.
- Import from the `#lib` alias, never with relative `../../` chains.
- Server-only code lives in `src/lib/server` and must never leak into client bundles.
- Secrets live in `.env` (gitignored, mirrored in `.env.example` without values). In production they are Wrangler secrets, never committed.
- Environment variables are declared in `src/env.ts` with `defineEnvVars` (SvelteKit 3 typed env) and imported from `$app/env/public` or `$app/env/private`. The old `$env/static/*` modules no longer exist.
- Schema changes go through Drizzle migrations (`db:generate` then `db:migrate`), not ad hoc SQL. One-off data edits (like hiding a fleet project) go through `wrangler d1 execute nipatiitti-fi --remote --command "..."` until the admin paper exists.
- Finish every task by running `pnpm check`, `pnpm lint`, and `pnpm test`.

## Site structure

- The whole site is one chart. A persistent maplibre-gl map (`src/lib/chart/ChartMap.svelte`) lives fixed behind everything in the root layout; pages are papers laid on it at real coordinates: `/log` (blog), `/manifest` (CV), `/tariff` (rates), `/muster` (guestbook), `/shipyard` (colophon), `/hail` (contact), `/design` (design system, footer link).
- The registry is `src/routes/locations.ts` (href, label, fix, zoom, nav flag). A new page means a route (content pages go under `src/routes/(paper)/`) plus one registry entry. Pages never touch the map. The root layout owns document titles from the registry.
- **The camera is the single source of truth.** Scroll and gestures drive the camera (`ChartMap`: scroll → pixel-lockstep `panBy`, `afterNavigate` → `flyTo`); the camera drives every sheet through the `chartAnchor` attachment in `src/lib/chart/chart.svelte.ts`, which glues a viewport-width wrapper to a fix with `translate(project(fix) − center) scale(2^(zoom − fixZoom))`, floored at `SHEET_MIN_SCALE`. The camera also drives the scrollbar back: every map move syncs `window.scrollY` to the `scrollForCamera` readout, and the root-layout scroll spacer is `paperHeight × sheetScale`, so the scroll range always matches the current paper's projected height. Anchored wrappers go `fixed top-0 left-0 w-full` only while `chart.map` exists; without JS the static flow layout stands, and the spacer keeps the document's native scroll height.
- Gestures: the chart is north-up and unpitched everywhere, and every gesture is live everywhere. On paper pages the split comes from the layering: a wheel over the paper scrolls the document (camera in lockstep), a wheel over the exposed chart zooms the map (that is how you sail between papers), and a ctrl-wheel pinch over the paper is handed to the camera. No shallow routing: plain SvelteKit navigation keeps the layout map alive.
- `src/routes/ChartMiniatures.svelte` lays an `aria-hidden` cover-sheet link on the chart at every nav fix except the current route; the real paper grows out of it on navigation.
- **The fleet**: every public GitHub repo (`nipatiitti`, forks excluded) is a vessel on the voyage track from Naantali to Tampere, oldest at the harbor. The track polylines come from routed GPX (generated data in `src/lib/chart/track-data.ts`, drawn as dashed map layers by `src/routes/ChartTrack.svelte`, always visible; the 171 km alternate passage is the fainter line). Fixes are pure math over the polyline (`src/lib/chart/track.ts`: `pointAlong`, `fleetFix`); `src/routes/FleetSheets.svelte` beads an `aria-hidden` cover sheet per project along it. Repo metadata plus GitHub-rendered README HTML is cached in the D1 `project` table (`src/lib/server/github.ts`, stale-while-revalidate via `platform.ctx.waitUntil`; optional `GITHUB_TOKEN` Wrangler secret raises the rate limit). The root `+layout.server.ts` loads the stops so `/fleet/[slug]` papers resolve their fixes; `/fleet` is the accessible register with search and technology filters. The `hidden` column 404s a project and pulls it off the chart.
- Transitions (`src/lib/ui/transitions.ts`: `paperLift`, `paperLand`) are opacity-only fades and must never touch transform or position, which belong to the anchor. All real motion is the camera. Both respect reduced motion; use that set, never hand-roll durations.
- The content plane is `pointer-events-none`; papers and fixed chrome opt back in with `pointer-events-auto` so the exposed chart stays draggable.

## Design system (NDS)

The Nipatiitti Design System lives in `src/lib/ui`: `theme.css` (Tailwind v4 tokens and utilities) plus the components, exported through the `#lib/ui` barrel. All new UI is built from it. The aesthetic is a nautical paper chart.

- Radius 0 everywhere. Shadows are hard offsets (`shadow-card`), never blurred.
- Fonts: IM Fell English for headings (italic plus `text-signal` for the emphasized clause), Gudea for body, Special Elite for every uppercase label, caption, nav item, and button.
- Buoy red `signal` is the link color, hover color, and emphasis. Use it sparingly.
- The 1.5px ink frame is the `chart-border` utility. Typewriter labels use `archive-label` / `archive-caption`. Never re-specify these by hand.
- One `RhumbLines` and at most one `Cartouche` per view. Their parent needs `relative overflow-hidden`.
- Nautical signal flags come from `SignalFlags` (muted ICS palette: flag-navy, signal, marker-gold, ink, inset). A flag row that repeats adjacent visible text must set `decorative`. The decode popup escapes upward, so keep sequences clear of clipping `overflow-hidden` ancestors.
- The type scale is fluid (rem based clamp). Add new sizes as `--text-*` tokens in `theme.css`, never as one-off px values.
- Fonts are self hosted via Fontsource, imported in `src/routes/+layout.svelte`. No CDN fonts.
- New components get a colocated `*.svelte.test.ts` covering their roles, labels, and interactions.

---

You are able to use the Svelte MCP server, where you have access to comprehensive Svelte 5 and SvelteKit documentation. Here's how to use the available tools effectively:

## Available Svelte MCP Tools:

### 1. list-sections

Use this FIRST to discover all available documentation sections. Returns a structured list with titles, use_cases, and paths.
When asked about Svelte or SvelteKit topics, ALWAYS use this tool at the start of the chat to find relevant sections.

### 2. get-documentation

Retrieves full documentation content for specific sections. Accepts single or multiple sections.
After calling the list-sections tool, you MUST analyze the returned documentation sections (especially the use_cases field) and then use the get-documentation tool to fetch ALL documentation sections that are relevant for the user's task.

### 3. svelte-autofixer

Analyzes Svelte code and returns issues and suggestions.
You MUST use this tool whenever writing Svelte code before sending it to the user. Keep calling it until no issues or suggestions are returned.
