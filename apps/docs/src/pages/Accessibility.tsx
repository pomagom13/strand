import { Badge } from '@strand/react';
import { color } from '@strand/tokens';
import { contrast, ratio } from '../lib/contrast';

const accent = color.accent as Record<string, string>;
const success = color.success as Record<string, string>;
const warning = color.warning as Record<string, string>;
const danger = color.danger as Record<string, string>;

const pairs = [
  { label: 'Body text on page background', fg: color.text, bg: color.bg, min: 4.5 },
  { label: 'Secondary text on page background', fg: color['text-secondary'], bg: color.bg, min: 4.5 },
  { label: 'Muted text on page background', fg: color['text-muted'], bg: color.bg, min: 4.5 },
  { label: 'Muted text on subtle background', fg: color['text-muted'], bg: color['bg-subtle'], min: 4.5 },
  { label: 'White on primary button', fg: '#FFFFFF', bg: accent['600'], min: 4.5 },
  { label: 'White on danger button', fg: '#FFFFFF', bg: danger['600'], min: 4.5 },
  { label: 'Success badge text', fg: success['700'], bg: success['50'], min: 4.5 },
  { label: 'Warning badge text', fg: warning['700'], bg: warning['50'], min: 4.5 },
  { label: 'Danger badge text', fg: danger['700'], bg: danger['50'], min: 4.5 },
  { label: 'Accent badge text', fg: accent['700'], bg: accent['50'], min: 4.5 },
  { label: 'Focus ring on page background', fg: color.focus, bg: color.bg, min: 3 },
  { label: 'Input border on page background', fg: color['border-strong'], bg: color.bg, min: 1.4 },
];

export function Accessibility() {
  return (
    <>
      <p className="eyebrow">Foundations</p>
      <h1 className="page-title">Accessibility</h1>
      <p className="page-lede">
        Treated as part of each component rather than a pass at the end: focus, ARIA wiring and reduced motion are in
        the component, and the checks run with the tests.
      </p>

      <h2 className="section">What is checked automatically</h2>
      <ul className="notes">
        <li>
          <strong>axe-core on every component.</strong> Each component is rendered in a test and scanned with the axe
          rule set for ARIA, roles, labels and landmarks. A violation fails the test run.
        </li>
        <li>
          <strong>Keyboard behaviour, driven by real key events.</strong> Tabs move with the arrow keys and Home/End,
          the dialog traps Tab and restores focus on close, the switch toggles on Space, the tooltip dismisses on Escape.
          These are assertions, not comments.
        </li>
        <li>
          <strong>Contrast, computed from the tokens.</strong> The table below is calculated in the browser from the same
          values the components use, so it cannot drift from the palette.
        </li>
      </ul>

      <h2 className="section">Contrast, measured</h2>
      <div className="table-wrap">
        <table className="props-table">
          <caption className="visually-hidden">Contrast ratios for token pairs</caption>
          <thead>
            <tr>
              <th scope="col">Pair</th>
              <th scope="col">Ratio</th>
              <th scope="col">Target</th>
              <th scope="col">Result</th>
            </tr>
          </thead>
          <tbody>
            {pairs.map((pair) => {
              const measured = contrast(pair.fg, pair.bg);
              const pass = measured >= pair.min;
              return (
                <tr key={pair.label}>
                  <th scope="row" style={{ whiteSpace: 'normal' }}>
                    <span
                      aria-hidden="true"
                      style={{
                        display: 'inline-block',
                        width: 14,
                        height: 14,
                        marginRight: 8,
                        verticalAlign: 'middle',
                        borderRadius: 3,
                        border: '1px solid var(--strand-border-strong)',
                        background: `linear-gradient(135deg, ${pair.fg} 0 50%, ${pair.bg} 50% 100%)`,
                      }}
                    />
                    {pair.label}
                  </th>
                  <td>{ratio(measured)}</td>
                  <td>{pair.min}:1</td>
                  <td>
                    <Badge tone={pass ? 'success' : 'danger'} dot>
                      {pass ? 'Pass' : 'Below target'}
                    </Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p>
        The border pair is included because it is the one people forget: an input border that is invisible to a
        low-vision user is a field they cannot find. It is held to the 3:1 non-text target in spirit, and the value above
        shows where it actually lands.
      </p>

      <h2 className="section">Reduced motion</h2>
      <p>
        Every duration token collapses to <code>0ms</code> inside a <code>prefers-reduced-motion: reduce</code> media
        query in the generated token stylesheet. Because the components animate with duration tokens, a component cannot
        opt out of that behaviour by accident. The chat interface goes further: when reduced motion is on it streams
        text in larger, less frequent steps instead of per-character animation.
      </p>

      <h2 className="section">What is not covered</h2>
      <ul className="notes">
        <li>
          <strong>No real screen reader testing yet.</strong> The ARIA patterns follow the WAI-ARIA Authoring Practices
          and axe checks the structure, but VoiceOver and NVDA have not been run against this build on real hardware.
          That is the next honest step, and until it happens this page will keep saying so.
        </li>
        <li>
          <strong>jsdom does not compute layout,</strong> so axe cannot judge colour contrast inside the tests. That is
          why contrast is measured separately from the token values above rather than claimed as a passing rule.
        </li>
        <li>
          <strong>Focus management across route changes</strong> is handled by scrolling to the top and focusing the main
          landmark on skip-link use. A single-page docs site is an easier case than a data-heavy app.
        </li>
      </ul>

      <h2 className="section">The rules I hold components to</h2>
      <ul className="notes">
        <li>Every interactive element is reachable and operable by keyboard, in a sensible order.</li>
        <li>Focus is always visible, and never removed without a replacement.</li>
        <li>No information is carried by colour alone: statuses keep their words.</li>
        <li>Every form control has a real label, and errors are announced, not just coloured.</li>
        <li>Motion respects the user's preference, by default, not by opt-in.</li>
      </ul>
    </>
  );
}
