# mod98-docs

Documentation site for [Mod98](https://github.com/ostia27/mod98), published at https://ostia27.github.io/mod98-docs/.

Built with VitePress.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs to docs/.vitepress/dist
```

## Deployment

`.github/workflows/docs.yml` builds and deploys to GitHub Pages on every push to `main` (repo settings: Pages -> Source -> GitHub Actions).

In CI, `DOCS_BASE` defaults to `/<repo>/`. If you use a custom domain, set the `VITEPRESS_BASE_PATH` repository variable to `/`. To preview a subpath build locally:

```bash
MSYS_NO_PATHCONV=1 DOCS_BASE=/mod98-docs/ npm run build
```
