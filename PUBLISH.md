# Publishing

The repo deploys itself. Two routes, both free.

## Route 1: GitHub Pages (already wired)

`.github/workflows/deploy.yml` type-checks, runs the tests, builds the tokens and the docs site, and deploys to
GitHub Pages on every push to `main`.

Set **Settings → Pages → Source** to **GitHub Actions** once, and the site is live at:

    https://pomagom13.github.io/strand/

## Route 2: any static host, single file

Some hosts only accept one uploaded file. For those:

```bash
npm install
npm run build:tokens
cd apps/docs && npx vite build --config vite.config.single.ts
```

That writes `apps/docs/dist-single/index.html` with the JS, CSS and fonts inlined. Upload that one file (it must keep
the name `index.html`).

## Route 3: any static host, folder upload

`npm run build` writes `apps/docs/dist`. Upload that folder as-is. The build uses a relative base, so it works at a
domain root, on a project path such as `/strand/`, or opened from a local folder.
