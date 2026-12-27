# Publishing

The repo deploys itself, free, on every push.

## GitHub Pages (wired)

`.github/workflows/publish.yml` type-checks, runs the tests, builds the tokens and the docs site, and deploys to
GitHub Pages on every push to `main`.

Live at **https://pomagom13.github.io/strand/**, with **Settings → Pages → Source** set to **GitHub Actions**.

The first commit carried the source as `strand-source.zip`; the workflow unpacks it, commits the tree back to `main`
and deletes the archive, then builds. Later pushes skip that step.

## Any static host, single file

Some hosts only accept one uploaded file. For those:

```bash
npm install
npm run build:tokens
cd apps/docs && npx vite build --config vite.config.single.ts
```

That writes `apps/docs/dist-single/index.html` with the JS, CSS and fonts inlined. Upload that one file (it must keep
the name `index.html`).

## Any static host, folder upload

`npm run build` writes `apps/docs/dist`. Upload that folder as-is. The build uses a relative base, so it works at a
domain root, on a project path such as `/strand/`, or opened from a local folder.
