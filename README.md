# mod98-docs

Documentation site for [Mod98](../mod98), built with VitePress.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in docs/.vitepress/dist
```

## Deploy

`.github/workflows/docs.yml` builds the site and publishes it to GitHub Pages on every push to `main`.

Repository settings → *Pages* → *Source*: **GitHub Actions**.

Base path: `DOCS_BASE` defaults to `/<repo>/` in CI. For a custom domain set the repository variable
`VITEPRESS_BASE_PATH` to `/`. Locally:

```bash
MSYS_NO_PATHCONV=1 DOCS_BASE=/mod98-docs/ npm run build   # Git Bash on Windows
```

## Version

VitePress is pinned to **1.6.4**, the current stable. The 2.0 line is still alpha (ESM-only, Vite 7/8,
Node 20.19+); the config is already `.mts`, so upgrading is a dependency bump and a re-test.
