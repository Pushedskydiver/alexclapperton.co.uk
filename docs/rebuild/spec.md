# alexclapperton.co.uk v3: spec

Status: **draft for grilling** · Branch: `rebuild` · Started 2026-12-14

This is the single source of truth for the rebuild. Decisions live in §11 (the decision log) with the date they were made; anything still open is in §12. If code and this doc disagree, fix one of them in the same PR.

---

## 1. Goal

A small, fast, accessible calling card for peers and recruiters. It says who Alex is, what he does, and how to get in touch, and it's a place to have fun with the craft (a creative 404, a `/uses` page, DatoCMS).

**Success looks like:**

- Lighthouse: Performance ≥ 95, and Accessibility, Best Practices and SEO all at 100, on every route, in CI.
- 0 axe violations on every route, in both colour modes.
- Home and Uses ship **0 KB of JavaScript**.
- Every word and image is editable in DatoCMS. A publish rebuilds the site with no code change.
- Alex can read any file in the repo and know what it does without opening three others.

**Non-goals for v1:** articles or a blog, a projects portfolio, a contact form, analytics, push notifications, offline support, i18n, draft preview.

## 2. Pages and URLs

| URL | What | Source |
|---|---|---|
| `/` | Home: intro, about, the Colour Contrast Checker, links | DatoCMS |
| `/uses/` | The tools, hardware and software Alex uses | DatoCMS |
| 404 | The fun page: creative, but still useful (a way home) | DatoCMS copy plus code |
| `/j/`, `/j/setup/` | Standalone noindex pages, carried over **verbatim** from their source (the old build minified them; v3 serves them as written) | `public/j/` |
| `/sitemap.xml`, `/robots.txt` | Generated at build time | Code |

### Retiring the old URLs

Every old URL gets a permanent redirect, so no link out there dies with a bare 404:

| Old | New | Status |
|---|---|---|
| `/about-me/` | `/#about` | 301 |
| `/contact/` | `/#contact` | 301 |
| `/portfolio/*`, `/articles/*`, `/topics/*` | `/` | 301 |
| `/offline/` | `/` | 301 |
| `/feed.xml` | (none) | 410 Gone |
| `/api/*` (old Netlify functions) | (none) | 410 Gone |

**The old service worker.** The current site registers `/sw.js`, so returning visitors have a worker that may keep serving the old cached site. v3 must ship a **kill-switch** `/sw.js` that unregisters itself and clears its caches. It stays live for at least 6 months.

## 3. Stack

| Concern | Choice | Why |
|---|---|---|
| Framework | React Router 8, framework mode, every route prerendered at build time. Only `build/client` is deployed | Static HTML on a CDN: no server, no cold starts, nothing to patch |
| Toolchain | Vite+ (Vite, Vitest, Oxlint, Oxfmt) | One toolchain with fast defaults |
| Language | TypeScript, `strict` | |
| Styling | CSS Modules, native nesting, logical properties | Scoped by default, no runtime |
| Content | DatoCMS via `@datocms/cda-client`, typed with `gql.tada` | Typed queries with no codegen step |
| Images | DatoCMS (imgix) via `react-datocms` `<SRCImage>` | A plain `<img srcset>`, no JS, AVIF and WebP |
| Tokens | DTCG JSON → Style Dictionary 5 → CSS custom properties | The standard format, and his own proven setup |
| Hosting | Netlify static deploy, plus a DatoCMS publish → Netlify build hook | |
| Generators | Hygen (`npm run new:c`, `new:r`) | Same as his work repos |

**Versions are pinned at install** (`npm view` on 2026-12-14: react-router 8.5.4, vite-plus 1.10.0, style-dictionary 5.8.0, @datocms/cda-client 0.3.2, gql.tada 1.11.6, react-datocms 8.1.3).

### JavaScript: zero by default, opt-in per route

React renders every page **at build time**. By default a page ships as HTML and CSS only. The root layout renders `<Scripts />` only when the matched route says `handle: { hydrate: true }`.

- Home and Uses don't hydrate: no React in the browser.
- The 404 page may hydrate if the fun needs it. It gets its own JS budget (§8).
- Navigation is full page loads, made smooth with cross-document View Transitions (`@view-transition { navigation: auto; }`) as progressive enhancement.
- The colour mode follows the system setting through `color-scheme` and `light-dark()`. A manual toggle is not in v1, because it would need JS on every page.

**T-01 result (2026-12-14): it works.** Built with Vite+ 1.10.0 and React Router 8.5.4, then checked in a browser:

- Home and Uses prerender with their loader data and ship **no `<script>` and no `modulepreload`**.
- A route with `handle: { hydrate: true }` hydrates and its button works.
- The config is `ssr: true` plus a `prerender` list of every path. With `ssr: false`, React Router also prerenders an SPA fallback page and refuses to build it without `<Scripts />`. With `ssr: true` there is no fallback. The server build is made but never deployed: Netlify publishes `build/client` only.
- Vite+ needs `vite` aliased to its core in `devDependencies` and `overrides` (`npm:@voidzero-dev/vite-plus-core@<version>`), so React Router's plugin and Vite+ share one Vite.
- Hydrating costs **about 107 KB gzip** (React, React DOM and the router). That is why nothing hydrates by default.

## 4. Architecture

```
app/
  root.tsx                  # html shell, <Scripts /> only when hydrate is on
  routes.ts                 # route config
  routes/
    home/
      home.tsx              # route module: loader, meta, page
      home.module.css
      home.query.ts         # gql.tada query
      home.test.tsx
      components/           # parts only Home uses
    uses/ …
    not-found/ …
  components/               # shared UI, one folder each
    site-header/
      site-header.tsx
      site-header.module.css
      site-header.test.tsx
  lib/
    datocms.ts              # one fetch helper, used by every loader
  styles/
    global.css              # reset, @layer order, base element styles
    tokens.css              # GENERATED by Style Dictionary, never edited
tokens/                     # DTCG source, the only place tokens are written
  global/
  semantic/
  component/
public/
  j/                        # untouched legacy pages
  fonts/
  sw.js                     # kill switch
generators/                 # hygen templates
tests/
  e2e/                      # Playwright with axe, one spec per route
docs/rebuild/               # this spec, the design system notes
```

**Rules that keep it readable:**

1. A route's parts live next to the route. A part moves to `app/components/` only when a second route needs it.
2. One component per folder, and the file names match the folder: `site-header.tsx`, `site-header.module.css`, `site-header.test.tsx`. No `index.ts` barrels.
3. Named exports only, except a route module's default export, which React Router requires. Props are a `type` with a `T` prefix. No `interface`.
4. Variants are typed unions mapped to classes. A variant name must be a key of the CSS module (`keyof typeof styles`), so a typo is a type error, not a silent miss.
5. Loaders fetch through `lib/datocms.ts` only. A failed query **fails the build** with the GraphQL error, rather than shipping an empty page.
6. CSS cascade layers in a fixed order: `@layer reset, tokens, base, components, utilities;`.

## 5. Content model (DatoCMS)

Small on purpose. Singletons for each page, plus two reusable blocks.

| Model | Kind | Fields |
|---|---|---|
| `site` | singleton | name, role, employer, employerUrl, email, socialLinks (block: `link`), defaultSeo (SEO field), favicon |
| `home` | singleton | heading, intro (structured text), photo (image, with alt required), sections (modular content: `aboutSection`, `featureSection`), seo |
| `featureSection` | block | eyebrow, title, body (structured text), links (block: `link`), image (optional) |
| `uses` | singleton | heading, intro, groups (block: `usesGroup`: title, items, each with name, note and url), seo |
| `notFound` | singleton | heading, body, homeLinkLabel |
| `link` | block | label, url, external (boolean) |

**Media rules:** alt text is required on every image field (enforced in DatoCMS validation). Focal points are set so imgix crops stay sensible.

**Publishing:** a DatoCMS "build trigger" calls a Netlify build hook. Netlify rebuilds and deploys in about a minute.

## 6. Design system

### Direction (from the moodboard)

- **Type:** Inter for headings and body, JetBrains Mono for labels and metadata. Both are variable, self-hosted `woff2` Latin subsets.
- **Colour:** the "Blush" palette, in light and dark (below), following the system setting.
- **Logo:** his existing pill-and-dot mark, merged into one SVG with `fill="currentColor"`. Check it at 16px and 32px for the favicon.
- **To decide from the screens:** the pill-and-dot rhythm as a site motif (dividers, nav underline).

| Role | Light | Dark |
|---|---|---|
| Page | `#FFF5F4` | `#1B1415` |
| Raised surface | `#FBDDD9` | `#2B1F21` |
| Muted text | `#5E5353` | `#BBAAAB` |
| Text | `#1C1515` | `#FBEFEE` |
| Accent | `#B3261E` | `#FF9A90` |

These expand into full global scales (`red` and `plum` from 50 to 900) in the design phase.

### Token tiers and naming

DTCG format (`$value`, `$type`, `{alias}` references). Three tiers. A component may only use semantic or component tokens, never global ones.

| Tier | Purpose | Example name | Ships as a CSS variable? |
|---|---|---|---|
| Global | The raw palette and scales, no meaning attached | `color.red.600`, `font.size.300`, `space.400` | **No**, resolved at build time |
| Semantic | What a value is *for* | `color.text.accent`, `color.surface.raised`, `space.inline.gap` | Yes: `--color-text-accent` |
| Component | Only when a component needs a value no semantic token describes | `button.color.background.hover` | Yes: `--button-color-background-hover` |

**Naming convention:** `category.role.variant.state`, lower case, dot-separated in JSON and dash-separated in CSS.

- **Categories:** `color`, `font`, `space`, `size`, `radius`, `border`, `shadow`, `motion`, `z`.
- **Roles** (for colour): `text`, `surface`, `border`, `focus`.
- **States** (always last, only when needed): `hover`, `active`, `disabled`, `selected`.
- **Scales:** numeric, in steps of 100 (`space.100`…`space.900`), so a new step can be added in between.
- **No prefix.** The names stay short, and the site has no third-party CSS to clash with.

**Light and dark** are one token, not two. Semantic colour tokens hold both values and build to `light-dark()`:

```css
--color-text-accent: light-dark(#b3261e, #ff9a90);
```

**Type styles** are named by typeface role and size step, never by element: `text.primary.100`…`text.primary.800` (Inter) and `text.secondary.100`, `text.secondary.200` (JetBrains Mono). This is the hillarys pattern. Any element can take any style.

**Fluid type and space:** Utopia-style `clamp()` scales, generated by Style Dictionary. **The root font size is never set**, so the user's browser setting always wins.

### Components (v1 inventory)

SkipLink, SiteHeader, SiteFooter, Logo, Link (internal or external, with a visible external cue), ButtonLink, Prose (structured text renderer), Image (`SRCImage` wrapper), SocialLinks, Section (heading plus `aria-labelledby`), UsesList, VisuallyHidden.

### Design deliverables (in Claude Design)

1. A foundations board: colour scales, semantic colour pairs in both modes with contrast ratios, the type scale, spacing, radius and focus style.
2. Each component, with its states: default, hover, focus-visible, active, forced-colours.
3. Screens for Home, Uses and 404, each at 375 / 768 / 1440 wide, in light and dark.
4. 404 concepts: two or three wild ideas to pick from.

## 7. Accessibility bar

Target: **WCAG 2.2 AA**. These are acceptance criteria on every UI ticket:

- 0 axe violations (unit tests and Playwright, both colour modes).
- Fully usable with a keyboard alone, with a focus style that's always visible (`:focus-visible`, ≥ 3:1 contrast against its surroundings).
- Text contrast ≥ 4.5:1 (≥ 3:1 for large text and UI parts), checked on the real token pairs.
- Reflows with no horizontal scroll at 320 CSS px wide and at 400% zoom.
- Motion only inside `prefers-reduced-motion: no-preference`. Hover-only effects only inside `(hover: hover)`.
- Works in Windows High Contrast (`forced-colors: active`).
- One `h1` per page, no skipped heading levels, landmarks (`header`, `nav`, `main`, `footer`), and a skip link.
- Links say where they go. External links are marked visibly and for screen readers.
- A manual VoiceOver pass (Safari, macOS and iOS) before each page ticket is closed.

## 8. Performance bar

Checked in CI with Lighthouse CI (mobile, simulated throttling) and a bundle-size check:

| Metric | Budget |
|---|---|
| Lighthouse Performance | ≥ 95 every route |
| LCP | < 1.5 s (lab) |
| CLS | 0 |
| JS on Home and Uses | 0 KB |
| JS on 404 | 0 KB. Concept D needs none. Any small enhancement is a plain script, not hydration (hydration costs ~107 KB) |
| CSS total | ≤ 20 KB gzip |
| Fonts total | ≤ 80 KB |
| Hero image | AVIF, `fetchpriority="high"`, explicit `width` and `height`, ≤ 80 KB at 2x |

Also: preload Inter only; size-adjusted fallback fonts so the swap doesn't shift text; long-cache hashed assets (`immutable`); no third-party requests except the DatoCMS image CDN, which gets a `preconnect`.

## 9. Testing

| Layer | Tool | What it proves |
|---|---|---|
| Unit and component | Vitest, Testing Library, `axe-core` (through `app/test/axe.ts`; `vitest-axe` is unmaintained) | Behaviour: what a user sees and can do. "Should render" plus `toBeTruthy()` is **not** a test. |
| Tokens | Vitest | Every semantic text and surface pair meets its contrast target in both modes |
| End to end | Playwright with `@axe-core/playwright` | Each route, in both colour modes: axe clean, keyboard path works, no console errors |
| Performance | Lighthouse CI | §8 budgets |
| Redirects | Playwright | Every row of §2's redirect table returns the right status and location |

CI (GitHub Actions) on every PR: format check → lint (Oxlint plus stylelint) → typecheck → unit → build → e2e → Lighthouse. Netlify deploy previews for eyeballing.

## 10. Workflow

- **Branch:** `rebuild` is long-lived. Feature branches come off it, and PRs go back into it. `main` stays live until cutover.
- **Tickets:** GitHub Issues on this repo with a Project board. Each ticket has an **Owner** (Alex or Claude), simple acceptance criteria, and the accessibility and performance ACs from §7 and §8 where they apply.
- **Commits:** `type: #12 - <gitmoji> Subject` (conventional commits, enforced by commitlint).
- **Formatting:** tabs, single quotes, semicolons, trailing commas, print width 80 (Oxfmt).
- **Lint:** Oxlint (TypeScript, React, hooks, jsx-a11y rules), with **no `eslint-disable` for `exhaustive-deps`**. Fix the dependency instead. Stylelint for CSS: `use-logical`, a camelCase class pattern, and no raw colour values outside `tokens/` (`color-no-hex`, plus a ban on named colours).
- **Reviews:** Claude reviews every PR Alex opens, against this spec, aiming for simple and readable code.

## 11. Decision log

| Date | Decision |
|---|---|
| 2026-12-14 | Audience: a calling card for peers and recruiters, with no freelance pitch |
| 2026-12-14 | Pages: Home, Uses and 404 only, plus `/j/`. Drop projects, articles, topics, the contact form, push, the offline page and analytics |
| 2026-12-14 | Contact: mailto, LinkedIn, GitHub and X |
| 2026-12-14 | Stack as in §3. Prerendered, not SSR |
| 2026-12-14 | Folder structure as in §4, not Atomic Design |
| 2026-12-14 | Tokens: DTCG JSON in the repo, built with Style Dictionary, designed in Claude Design |
| 2026-12-14 | Type: Inter and JetBrains Mono, variable, 80 KB budget |
| 2026-12-14 | Palette: Blush, light and dark |
| 2026-12-14 | Logo: keep the current mark |
| 2026-12-14 | Testing bar and tickets as in §9 and §10 |
| 2026-12-14 | Don't wait for the AIOS workflow hub. Adopt it once it has shipped |
| 2026-12-14 | Zero JS by default, with opt-in hydration per route, proven by T-01 first |
| 2026-12-14 | The GDS role (Frontend Developer, G7) goes on the site straight away, before 1 February |
| 2026-12-14 | Uses groups: Desk, Hardware, Editor and terminal, Apps, Browser extensions |
| 2026-12-14 | Pill-and-dot motif: kept, as the layout language (nav marker, dividers, dot badges, pill chips and buttons, the contact band, Uses cards). Photos stay rounded rectangles with an offset shadow block, not masked into pills or circles |
| 2026-12-14 | No manual light/dark toggle in v1 |
| 2026-12-14 | Type styles named `text.primary.N` and `text.secondary.N`, agnostic of element (as in hillarys) |
| 2026-12-14 | Photos: Alex supplies them; Claude has creative freedom over the crop and treatment |
| 2026-12-14 | 404: concept D, the mud-crawl photo with the logo's pills and dots scattered around it. Screens signed off in Claude Design (canvas fcd5e42a) |
| 2026-12-14 | T-01 passed: zero JS by default works, with `ssr: true` at build time and nothing but static files deployed |

## 12. Open questions

None right now. New questions get added here with a date.

## 13. Milestones

| # | Milestone | Done when |
|---|---|---|
| M0 | Spike | ✅ T-01 proved the zero-JS prerender works with Vite+ (locally; Netlify confirmed on the first deploy preview) |
| M1 | Boilerplate | Clean branch, toolchain, CI green on an empty page, generators, `/j/` carried over, redirects and the SW kill switch |
| M2 | Design system | Foundations, components and screens signed off in Claude Design. Tokens in DTCG, building to CSS |
| M3 | Content | DatoCMS models created and the content entered. Build hook wired up |
| M4 | Pages | Home and Uses built to the ACs |
| M5 | 404 | The fun one |
| M6 | Cutover | `rebuild` merged to `main`, old URLs checked, the SW kill switch live |
