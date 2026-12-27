# Decisions

The choices in this repo that are easy to get wrong, and the reasoning behind each. Written so the code can be
defended in a code review or an interview, not just read.

## 1. Tokens are generated, never hand-written

`tokens.json` is the only place a value lives. The build emits CSS custom properties, a dark theme block, and a
`.d.ts` with literal keys.

**Why:** the usual failure is a palette that drifts because someone adds a hex value in a component. Generating the
types means a renamed or removed token fails `tsc` at every use site instead of silently falling back to a browser
default. That fallback is invisible: `var(--strand-color-border)` on a token that no longer exists renders as no
border at all, not an error.

**The bug this caught:** the first build of this site shipped components referencing `--strand-surface` while the
generator emitted `--strand-color-surface`. Nothing failed, the page just quietly lost its borders and surfaces. The
fix was a check that every `var(--strand-*)` in the CSS exists in the generated stylesheet.

## 2. Native elements first

Select, Checkbox and Switch are built on the platform's own controls (`<select>`, `<input type="checkbox">`,
`<button role="switch">`).

**Why:** a custom listbox has to rebuild type-ahead, Escape, arrow keys, Home/End, the mobile picker and the
announcement of the selected option. Most implementations get at least one wrong. Styling the native control keeps all
of it for free. The trade-off is that the popup itself cannot be styled, which is a cost worth paying here.

## 3. Loading uses `aria-disabled`, not `disabled`

A button in the loading state sets `aria-busy` and `aria-disabled`, ignores activation, and stays focusable.

**Why:** a native `disabled` button is removed from the tab order and loses focus the moment it is disabled. If a
keyboard user pressed Enter on a form's submit button, focus drops to the document body mid-action, and the next Tab
starts from the top of the page. `aria-disabled` keeps the element in place and communicates the state.

**Trade-off:** the click handler has to guard activation itself, because the browser no longer blocks it. That guard is
one line and covered by a test.

## 4. The toast live region exists before the message

`ToastProvider` renders an empty `<div role="status" aria-live="polite">` at mount and appends messages into it.

**Why:** a live region that is created at the same moment as its content is frequently not announced, because assistive
technology only observes changes to regions that already exist in the accessibility tree. This is the single most
common toast bug.

Timers also pause on hover and focus, and preserve the remaining time rather than restarting, so a user reading a toast
is not interrupted by it disappearing.

## 5. The chat transcript is not a live region

The message list is `role="log"` with `aria-live="off"`. A separate visually hidden status region announces "Assistant
is responding" and "Response complete, 4 tool calls".

**Why:** a polite live region on a container that changes on every streamed token makes a screen reader read the
response one syllable at a time, repeatedly interrupting itself. What a screen reader user needs is to know that a
response started, and to be told when it finished so they can go and read it.

## 6. Chat state is a reducer over protocol events

The UI renders from `message_start` / `text` / `tool_start` / `tool_end` / `message_end` frames. The producer is a
scripted async generator behind the same boundary a real stream would use.

**Why:** it makes the transport swappable. Replacing the script with a `fetch` that reads a `ReadableStream` and
decodes the same frames changes one file and no components. It also makes abort trivial: one `AbortController` passed
into the generator, and stopping marks the partial message as stopped instead of deleting work the user already read.

## 7. Tabs use roving tabindex, not a tab stop per tab

Only the selected tab is in the tab order; arrows move between tabs; Home/End jump to the ends.

**Why:** that is the WAI-ARIA tabs pattern, and it means Tab moves past the tab list to the panel content rather than
stopping on every tab. A tab list with six tabs should cost one Tab press, not six.

## 8. Reduced motion changes behaviour, not just CSS

Duration tokens collapse to `0ms`, and the chat demo also switches to larger, less frequent text steps and stops the
caret blinking.

**Why:** a token-level change only removes transitions. Content that animates itself, like a per-character stream or a
blinking caret, has to be told about the preference in code.

## 9. Hash routing

The docs site routes on the hash.

**Why:** a static host has no rewrite rules by default, so a path route 404s on refresh unless the host is configured
for it. Hash routing makes the build portable: it works on GitHub Pages under a project path, at a domain root, and
from a local folder, with no server configuration at all.

**Trade-off:** worse for SEO and for link previews. For a component library's documentation that is an acceptable
trade; for a marketing site it would not be.

## 10. Skins are tokens, not branches

Two alternative identities ship with the docs site, switchable from the top bar. They are implemented as token
overrides (`packages/tokens/skins.json` → `dist/skins.css`) plus one stylesheet of structural rules scoped to
`[data-skin]`, and nothing else: no component takes a `variant="ledger"` prop, no page has a skin branch, and the
default look is untouched when the attribute is `strand`.

**Trade-off:** a skin can change colour, type, radius and the docs shell, but it cannot restructure a component. That
is the point — a system whose look can be swapped without touching the components is a system whose components are
actually independent of the look. The cost is that a direction needing a different component anatomy would be a
component change, not a skin.

**What it caught:** the primary button had a hard-coded `#fff` label. Ledger's accent is ink, which inverts to a light
fill in dark mode, so the label had to become a token (`accent-contrast`) before that direction could pass contrast.
A hard-coded colour that had been invisible for months surfaced the moment a second palette existed.

## 11. What is deliberately not here

- No Storybook. The docs site renders the components directly, which is less machinery and one fewer thing to keep in
  sync, at the cost of not having per-state stories.
- No visual regression testing yet. It is the next thing I would add, because CSS Module edits are exactly the kind of
  change that a unit test will not catch.
- No real screen reader pass. The ARIA follows the authoring practices and axe checks structure, but VoiceOver and NVDA
  have not been run against this build. The accessibility page says so in the same words, so the claim and the gap stay
  honest.
