# Strand

A design system built end to end: tokens generated from one source file, 14 accessible React components, a
documentation site that renders the real components, and a working AI chat interface assembled from them.

**Live site:** not published yet. See [PUBLISH.md](./PUBLISH.md) for the two routes (GitHub Pages via the included workflow, or a single-file drop).

The point of the repo is the chain, not a screenshot of it: change a value in `packages/tokens/tokens.json` and the CSS
custom properties, the TypeScript types, the docs site and every component follow.

## What is in here

```
packages/
  tokens/          tokens.json  ->  CSS custom properties + typed JS module (build.mjs)
  react/           the component library: typed props, CSS Modules, tests
apps/
  docs/            the documentation site and the AI chat showcase (Vite + React)
```

### Tokens

`packages/tokens/tokens.json` is the single source of truth. `build.mjs` flattens it into `--strand-` prefixed custom
properties, emits the dark theme block from the same structure, and writes a `.d.ts` with literal keys so a renamed
token becomes a type error rather than a silent fallback.

Every duration token collapses to `0ms` inside `prefers-reduced-motion: reduce`, so a component cannot opt out of the
user's motion preference by accident.

### Components

Button, TextField, Textarea, Select, Checkbox, Switch, Badge, Card, Avatar, Skeleton, Dialog, Tabs, Tooltip, Toast.

Each one lives in its own folder with a `.tsx` and a `.module.css`. Behaviour that is usually bolted on later (focus
traps, roving tabindex, live regions) is inside the component and covered by tests.

### Docs site

Hash routing, so the built site is a plain static tree that works at a domain root, on a project path, or from a folder.
Every component page renders the live component next to the code that produced it.

### The chat interface

`apps/docs/src/showcase` is a working AI chat screen: streaming text, tool calls that open and close with running,
done and failed states, an abort that stops the stream, and an event-stream pane that shows the protocol frames as they
arrive. The producer is scripted, but the UI renders from protocol events, so a real stream would slot into the same
loop.

## Run it

```bash
npm install
npm run build:tokens     # generate tokens.css and the typed token module
npm run dev              # docs site on http://localhost:5173
npm test                 # Vitest + Testing Library + axe-core
npm run typecheck        # tsc --noEmit, strict
npm run build            # tokens + production build of the docs site
```

## Identities

The system ships three complete looks, switchable from the top bar and remembered between visits: **Ledger** (the
default), **Strand** and **Signal**. Each is a token file plus a stylesheet, so the components, props and behaviour
are identical across all three. See [SKINS.md](./SKINS.md) for the typefaces, licences, palettes and graphic devices,
and run `node scripts/contrast.mjs` to re-measure every text pairing in light and dark.

## Accessibility

- axe-core runs over every component in the test suite; a violation fails the build.
- Keyboard behaviour is asserted with real key events: tabs (arrow keys, Home/End), dialog (focus trap, Escape, focus
  restoration), switch (Space and Enter), tooltip (Escape), checkbox (label click).
- Contrast is computed from the token values and shown on the accessibility page, so it cannot drift from the palette.
- What is *not* covered is listed on that page too: no real screen reader pass yet, and jsdom cannot evaluate colour
  contrast inside axe.

## Decisions

See [DECISIONS.md](./DECISIONS.md) for the reasoning behind the parts that are easy to get wrong: native elements
first, `aria-disabled` instead of `disabled` while loading, a polite live region that exists before the message, and the
event-driven chat state machine.

## Licence

MIT. Built by Mohamed Rafeeh Ibrahim. The code is original and generic; it contains nothing from any employer's
product.
