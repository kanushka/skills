# Site — skills.kanushka.com

Static site for this skills collection. `build.mjs` generates every page from the repo's own files, so the site cannot drift from them:

| Page content | Source |
|---|---|
| Groups, their order and descriptions | `skills.sh.json` |
| Home title, intro, Install section | `README.md` |
| Runs in / dispatches to / requires / status, purpose line, overview, install command | the `Skill` tables, per-skill sections and code blocks in `docs/*.md` |
| Skill name, fallback purpose, full skill text, file list | `skills/<name>/SKILL.md` and its directory |

The one hand-made part is the illustration per skill in `art.mjs` (inline SVG, keyed by skill name). A skill without an entry there simply gets no picture. Agent marks come from `logos/`: `claude.svg` (simple-icons 16) marks Claude and `openai.svg` (simple-icons 14, since dropped from that set) marks Codex. Both are trademarks of their owners.

Stack: one Node script plus [`marked`](https://marked.js.org/). Fonts (Instrument Sans, IBM Plex Mono) are self-hosted from `@fontsource` packages. No framework, no client-side rendering.

## Local

```bash
cd site
npm install
npm run build      # writes site/dist
npm run preview    # builds, then serves http://localhost:4321
```

## Cloudflare Pages

Create the project (dashboard → Workers & Pages → Create → Pages → Connect to Git → `kanushka/skills`):

| Setting | Value |
|---|---|
| Production branch | `main` |
| Framework preset | None |
| Root directory | `site` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node version | from `site/.node-version` (22); set env var `NODE_VERSION=22` if the build picks another |

The build reads `../README.md`, `../docs`, `../skills` and `../skills.sh.json`; Pages clones the whole repo, so a root directory of `site` still sees them. Under Settings → Builds → Build watch paths, leave the default (all paths) or include `README.md`, `docs/*`, `skills/*`, `skills.sh.json` and `site/*`, so a docs-only change still redeploys.

Custom domain:

1. Pages project → Custom domains → Set up a custom domain → `skills.kanushka.com`.
2. If `kanushka.com` is a zone on the same Cloudflare account, confirm and Cloudflare adds the proxied `CNAME skills → <project>.pages.dev` itself.
3. If the DNS lives elsewhere, add that `CNAME` by hand at the DNS host, then wait for the domain to show Active.

Direct upload instead of Git, from a logged-in machine:

```bash
cd site && npm run build && npx wrangler pages deploy
```

`wrangler.toml` names the project `kanushka-skills` and points at `dist`; rename it there if the Pages project gets a different name. `dist/_headers` sets font caching and two security headers.
