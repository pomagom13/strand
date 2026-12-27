# Two directions

Strand ships three identities. `Ledger` is the default. `Strand` is the original look, kept as one of the three. `Ledger` and `Signal` are complete alternatives: a display typeface, a palette, a recurring graphic device, a different home-page opening, and the same treatment carried into the docs pages and the settings screen.

They are toggled from the top bar. The choice is stored in `localStorage` and applied as `data-skin` on `<html>`, so no component markup, props or behaviour changes between them. Only tokens and CSS.

## How it is wired

- `packages/tokens/skins.json` holds each skin as token overrides (colour light and dark, radius, font stacks), plus its metadata.
- `packages/tokens/build.mjs` generates `dist/skins.css` (`[data-skin="ledger"] { … }` and a `[data-theme="dark"]` block) and `dist/skins.js` for the metadata.
- `apps/docs/src/skins/skins.css` holds the structural half: type roles, the graphic device, the home-page opening, the docs shell.
- `apps/docs/src/skins/SkinSwitcher.tsx` owns the state and the `data-skin` attribute.

Adding a fourth direction means one entry in `skins.json` and one section in `skins.css`.

## Ledger

A printed page. Ink on paper, one burnt-orange spot, a serif that carries the voice and a grotesque that stays out of the way.

- **Typeface:** Fraunces for display (SIL Open Font License 1.1), Instrument Sans for text (SIL Open Font License 1.1), JetBrains Mono for labels and code (SIL Open Font License 1.1). All shipped with the repo through `@fontsource-variable` packages, which include the licence text.
- **Palette:** warm-neutral ink and paper, accent is ink itself (`#2E2822`), so primary actions are black on white and invert to light on dark. A single burnt-orange spot (`#9C3A14`, `#F0A583` in dark) marks section numbers, eyebrows and inline links.
- **Graphic device:** the numbered hairline. Every section is numbered `01`, `02`, `03` in mono and sits under a 1px rule; the home page opens with a rule, a statement in two lines, and a numbered index of what is in the repo.
- **Corners:** 2–6px. No shadows on panels.

## Signal

An instrument panel. A measured grid, mono labels, squared corners and one process blue.

- **Typeface:** Space Grotesk for display and text (SIL Open Font License 1.1), JetBrains Mono for labels and code (SIL Open Font License 1.1).
- **Palette:** cool graphite, accent process blue (`#1F45D8`, `#3B62F0` in dark).
- **Graphic device:** registration ticks and mono labels. Every panel gets corner ticks; every section gets a `/ 01` label in mono over a full-width rule; the home page opens as a bordered spec sheet on a 72px grid, with a live readout of components, tokens, tests, dependencies and licence.
- **Corners:** 0. Avatars and switches stay round so the controls still read as controls.

## Contrast

Every pairing below is measured, not assumed (`node scripts/contrast.mjs`), light and dark, for all three identities: body, secondary and muted text, both button labels, all three badge tones and the focus ring. The lowest ratio in the set is 5.01:1 (Signal, dark, white on the blue primary button); the rest sit between 6:1 and 18:1.
