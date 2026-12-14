# alexclapperton.co.uk

Alex Clapperton's personal site, v3. Three pages (Home, Uses and a 404),
prerendered to static HTML. Home and Uses ship no JavaScript at all.

The plan, the decisions and the reasons for them are in
[docs/rebuild/spec.md](docs/rebuild/spec.md). Read that first.

## Getting started

You need Node 24 (`nvm use` reads `.nvmrc`).

```bash
npm install
npm run dev
```

`npm install` also turns on the Git hooks: a pre-commit check of the staged
files, and a commit message check.

## Commands

| Command                                  | What it does                                                      |
| ---------------------------------------- | ----------------------------------------------------------------- |
| `npm run dev`                            | Builds the tokens, then starts the dev server                     |
| `npm run build`                          | Builds the site into `build/client`, the folder Netlify publishes |
| `npm run check`                          | Formatting, lint and type checks (Vite+: Oxfmt, Oxlint, tsrs)     |
| `npm run lint:css`                       | Stylelint: logical properties, camelCase classes, no raw colours  |
| `npm test`                               | Unit and component tests, including colour contrast on the tokens |
| `npm run test:e2e`                       | Playwright with axe, in light, dark and phone. Run `build` first  |
| `npm run tokens`                         | Builds `app/styles/tokens.css` from `tokens/`                     |
| `npm run new:c -- --name x`              | A shared component in `app/components/x/`                         |
| `npm run new:c -- --name x --route home` | A component only Home uses, in `app/routes/home/components/x/`    |
| `npm run new:r -- --name x`              | A new page at `/x`, added to the routes and the prerender list    |

To test the redirects, run the end-to-end tests against a Netlify deploy
preview: `BASE_URL=https://deploy-preview-1--<site>.netlify.app npm run test:e2e`.

## Where things live

```
app/
  root.tsx          The HTML shell. Ships React only for routes that ask
  routes.ts         The route list
  routes/<page>/    A page, its styles, tests and the parts only it uses
  components/<x>/   Parts two or more pages use
  styles/           global.css (layers, reset, base); tokens.css is generated
  test/             Test setup and the axe helper
tokens/             Design tokens (DTCG): the only place colours and sizes live
public/             Copied as is: /j/, the service worker kill switch, redirects
generators/         Templates for new:c and new:r
tests/e2e/          Playwright tests and the static server they run against
```

## Commits

`type: #12 - <gitmoji> Subject`, for example `feat: #12 - ✨ Add the site header`.
