import { color, elevation, motion, radius, space, text } from '@strand/tokens';
import { Badge } from '@strand/react';
import { contrast, ratio } from '../lib/contrast';

function Swatches({ group, label }: { group: Record<string, string>; label: string }) {
  return (
    <>
      <h3 className="subsection">{label}</h3>
      <div className="token-grid">
        {Object.entries(group).map(([name, value]) => (
          <div className="token" key={name}>
            <div className="token__swatch" style={{ backgroundColor: value }} />
            <div className="token__meta">
              <span className="token__name">
                {label.toLowerCase().replace(/\s+/g, '-')}.{name}
              </span>
              <span className="token__value">{value}</span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

const neutral = color.neutral as Record<string, string>;
const accent = color.accent as Record<string, string>;

const semantic = [
  { name: 'color.text', value: color.text, on: color.bg, role: 'Body text' },
  { name: 'color.text-secondary', value: color['text-secondary'], on: color.bg, role: 'Supporting text' },
  { name: 'color.text-muted', value: color['text-muted'], on: color.bg, role: 'Hints and metadata' },
  { name: 'color.focus', value: color.focus, on: color.bg, role: 'Focus ring' },
  { name: 'color.border-strong', value: color['border-strong'], on: color.bg, role: 'Input borders' },
];

export function Foundations() {
  return (
    <>
      <p className="eyebrow">Foundations</p>
      <h1 className="page-title">Tokens</h1>
      <p className="page-lede">
        Every value below comes from <code>packages/tokens/tokens.json</code>. A build script turns that file into CSS
        custom properties and a typed JavaScript module, so the documentation, the components and the type checker all
        read the same numbers.
      </p>

      <h2 className="section">How a token becomes a value</h2>
      <p>
        <code>tokens.json</code> is nested and readable. The build flattens it into <code>--strand-</code> prefixed
        custom properties, emits a dark theme block from the same structure, and writes a <code>.d.ts</code> that gives
        every group its literal keys. Rename a step in the JSON and the build fails the type check wherever the old name
        was used, which is the point.
      </p>

      <h2 className="section">Colour</h2>
      <p>
        Two ramps and a small set of semantic aliases. Components never reference a ramp step directly; they use a
        semantic token, which is what makes the dark theme twelve lines instead of a rewrite.
      </p>
      <Swatches group={neutral} label="Neutral" />
      <Swatches group={accent} label="Accent" />

      <h3 className="subsection">Semantic aliases</h3>
      <div className="table-wrap">
        <table className="props-table">
          <caption className="visually-hidden">Semantic colour tokens with measured contrast</caption>
          <thead>
            <tr>
              <th scope="col">Token</th>
              <th scope="col">Value</th>
              <th scope="col">Use</th>
              <th scope="col">Contrast on background</th>
            </tr>
          </thead>
          <tbody>
            {semantic.map((token) => {
              const measured = contrast(token.value, token.on);
              const pass = measured >= 4.5 ? 'AA text' : measured >= 3 ? 'AA large / UI' : 'Decorative';
              return (
                <tr key={token.name}>
                  <th scope="row">
                    <code>{token.name}</code>
                  </th>
                  <td>
                    <code>{token.value}</code>
                  </td>
                  <td>{token.role}</td>
                  <td>
                    {ratio(measured)} <span className="muted">· {pass}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p>
        These ratios are computed in the browser from the token values, not typed into the page. The accessibility page
        explains the thresholds and what was checked against them.
      </p>

      <h2 className="section">Spacing</h2>
      <p>A 4px base with a few half steps. Gaps come from this scale only, which is why vertical rhythm holds.</p>
      <div className="scale-list">
        {Object.entries(space).map(([name, value]) => (
          <div className="scale-row" key={name}>
            <span>space.{name}</span>
            <span
              className="scale-row__bar scale-row__bar--space"
              style={{ width: value === '0px' || value === '1px' || value === '2px' ? '2px' : value }}
            />
            <span>{value}</span>
          </div>
        ))}
      </div>

      <h2 className="section">Type</h2>
      <p>
        Inter for the interface, JetBrains Mono for code and token names. Sizes are rem-based so a browser font-size
        preference is respected rather than overridden.
      </p>
      <div className="scale-list">
        {Object.entries(text.size).map(([name, value]) => (
          <div key={name} style={{ paddingBottom: 'var(--strand-space-8)' }}>
            <div style={{ fontSize: value, lineHeight: text.leading.tight, letterSpacing: text.tracking.tight }}>
              The quick brown fox
            </div>
            <div className="token__value">
              text.size.{name} · {value}
            </div>
          </div>
        ))}
      </div>

      <h3 className="subsection">Weights and leading</h3>
      <p>
        {Object.entries(text.weight).map(([name, value]) => (
          <Badge key={name} tone="neutral">
            {name} {value}
          </Badge>
        ))}{' '}
      </p>
      <p className="muted">
        Leading: tight {text.leading.tight}, snug {text.leading.snug}, normal {text.leading.normal}, relaxed{' '}
        {text.leading.relaxed}. Tracking: {Object.entries(text.tracking).map(([name, value]) => `${name} ${value}`).join(', ')}.
      </p>

      <h2 className="section">Radius</h2>
      <div style={{ display: 'flex', gap: 'var(--strand-space-12)', flexWrap: 'wrap', marginBottom: 'var(--strand-space-24)' }}>
        {Object.entries(radius).map(([name, value]) => (
          <div key={name} style={{ textAlign: 'center' }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: value,
                background: 'var(--strand-color-accent-100)',
                border: '1px solid var(--strand-color-accent-200)',
              }}
            />
            <span className="token__value">
              {name} · {value}
            </span>
          </div>
        ))}
      </div>

      <h2 className="section">Elevation</h2>
      <div style={{ display: 'flex', gap: 'var(--strand-space-16)', flexWrap: 'wrap', marginBottom: 'var(--strand-space-24)' }}>
        {Object.entries(elevation).map(([name, value]) => (
          <div
            key={name}
            style={{
              width: 120,
              height: 76,
              display: 'grid',
              placeItems: 'center',
              borderRadius: 'var(--strand-radius-md)',
              background: 'var(--strand-surface)',
              boxShadow: value,
              fontSize: 'var(--strand-text-size-12)',
              color: 'var(--strand-text-muted)',
            }}
          >
            elevation.{name}
          </div>
        ))}
      </div>

      <h2 className="section">Motion</h2>
      <p>
        Durations and easings are tokens, and every duration collapses to <code>0ms</code> under{' '}
        <code>prefers-reduced-motion: reduce</code>. Components do not each have to remember to check the media query.
      </p>
      <div className="table-wrap">
        <table className="props-table">
          <caption className="visually-hidden">Motion tokens</caption>
          <thead>
            <tr>
              <th scope="col">Token</th>
              <th scope="col">Value</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(motion.duration).map(([name, value]) => (
              <tr key={name}>
                <th scope="row">
                  <code>motion.duration.{name}</code>
                </th>
                <td>
                  <code>{value}</code>
                </td>
              </tr>
            ))}
            {Object.entries(motion.ease).map(([name, value]) => (
              <tr key={name}>
                <th scope="row">
                  <code>motion.ease.{name}</code>
                </th>
                <td>
                  <code>{value}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
