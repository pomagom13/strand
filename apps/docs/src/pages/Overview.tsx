import { Badge, Button, Card, CardBody, CardTitle } from '@strand/react';

const contents = [
  {
    title: 'Tokens',
    body: 'One JSON file generates 118 CSS custom properties and a typed module. Colour, space, type, radius, elevation, motion, z-index.',
    href: '#/foundations',
  },
  {
    title: 'Components',
    body: '15 React components with typed props, CSS Modules, and the keyboard behaviour documented next to them.',
    href: '#/components',
  },
  {
    title: 'Accessibility',
    body: 'Focus, ARIA and reduced motion treated as part of the component, and checked by tests that run on every build.',
    href: '#/accessibility',
  },
  {
    title: 'A real screen',
    body: 'An AI chat interface with streaming responses and tool-call rendering, built only from the pieces above.',
    href: '#/patterns/chat',
  },
];

const LEDE =
  'Strand is a small design system built end to end: tokens generated from a single source, accessible React components, this documentation site, and a working AI chat interface assembled from the same primitives. It exists to show the whole chain, not a screenshot of it.';

const index = [
  { num: '01', name: 'Tokens', note: '118 CSS custom properties, generated from one file', href: '#/foundations' },
  { num: '02', name: 'Components', note: '15 components, typed props, keyboard notes', href: '#/components' },
  { num: '03', name: 'Accessibility', note: 'Focus, ARIA and reduced motion, covered by tests', href: '#/accessibility' },
  { num: '04', name: 'A real screen', note: 'An AI chat interface built from the same parts', href: '#/patterns/chat' },
];

const spec = [
  { term: 'Components', value: '15' },
  { term: 'Tokens', value: '118' },
  { term: 'Tests', value: '23' },
  { term: 'Runtime deps', value: '2' },
  { term: 'Licence', value: 'MIT' },
];

function Actions() {
  return (
    <div className="hero__actions">
      <a href="#/components" style={{ textDecoration: 'none' }}>
        <Button size="lg">Browse components</Button>
      </a>
      <a href="#/patterns/chat" style={{ textDecoration: 'none' }}>
        <Button size="lg" variant="secondary">
          Open the chat interface
        </Button>
      </a>
    </div>
  );
}

/**
 * The original opening. Kept exactly as it was, and shown while the default
 * identity is active.
 */
function StrandOpening() {
  return (
    <div className="opening opening--strand">
      <p className="eyebrow">Design system · v0.1.0</p>
      <h1 className="page-title">One set of decisions, made once.</h1>
      <p className="page-lede">{LEDE}</p>
      <div style={{ marginBottom: 'var(--strand-space-40)' }}>
        <Actions />
      </div>
    </div>
  );
}

function LedgerOpening() {
  return (
    <section className="opening opening--ledger" aria-label="Introduction">
      <div className="hero__kicker">
        <span>Design system</span>
        <span>v0.1.0</span>
        <span>MIT</span>
      </div>
      <h1 className="hero__statement">
        One set of decisions,
        <br />
        <em>made once.</em>
      </h1>
      <div className="hero__foot">
        <p className="hero__lede">{LEDE}</p>
        <Actions />
      </div>
      <ol className="hero__index">
        {index.map((item) => (
          <li key={item.num}>
            <a href={item.href} className="hero__index-link">
              <span className="hero__index-num">{item.num}</span>
              <span className="hero__index-name">{item.name}</span>
              <span className="hero__index-note">{item.note}</span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}

function SignalOpening() {
  return (
    <section className="opening opening--signal" aria-label="Introduction">
      <span className="ticks" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      <div className="hero__body">
        <p className="hero__label">
          <span>/</span> design system <span>/</span> v0.1.0 <span>/</span> MIT
        </p>
        <h1 className="hero__statement">One set of decisions, made once.</h1>
        <p className="hero__lede">{LEDE}</p>
        <Actions />
      </div>
      <dl className="hero__spec">
        {spec.map((item) => (
          <div key={item.term}>
            <dt>{item.term}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function Overview() {
  return (
    <>
      <StrandOpening />
      <LedgerOpening />
      <SignalOpening />

      <h2 className="section">What is in the repo</h2>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 'var(--strand-space-16)',
          marginBottom: 'var(--strand-space-24)',
        }}
      >
        {contents.map((item) => (
          <a key={item.title} href={item.href} style={{ textDecoration: 'none', color: 'inherit' }}>
            <Card interactive padding="md" style={{ height: '100%' }}>
              <CardTitle>{item.title}</CardTitle>
              <CardBody>{item.body}</CardBody>
            </Card>
          </a>
        ))}
      </div>

      <h2 className="section">Why it is shaped this way</h2>
      <p>
        A design system fails in three ordinary ways. The tokens drift, so the same grey is three different greys. The
        components work with a mouse and fall apart with a keyboard. The documentation describes a version that no
        longer exists.
      </p>
      <p>
        Each of those is a structural problem, not a discipline problem, so each has a structural answer here. Tokens
        are generated from one file, and the CSS and the TypeScript types come out of the same source. Keyboard and
        screen-reader behaviour lives inside the component and is covered by tests that fail the build. This site is
        the documentation, and it renders the real components, so it cannot describe something it does not have.
      </p>

      <h2 className="section">Two decisions worth knowing about</h2>
      <p>
        <strong>Native elements first.</strong> Select, checkbox and the switch are built on the platform's own
        controls. A custom listbox has to rebuild type-ahead, Escape, arrow keys and the mobile picker, and most
        implementations get at least one of them wrong. The components style the native control rather than replacing
        it.
      </p>
      <p>
        <strong>Loading is not disabled.</strong> When a button starts loading it sets <code>aria-busy</code> and{' '}
        <code>aria-disabled</code> instead of the native <code>disabled</code> attribute. A native disabled button loses
        focus the moment it is disabled, which drops a keyboard user back to the top of the document mid-action.
      </p>

      <h2 className="section">Stack</h2>
      <p>
        React 19, TypeScript in strict mode, Vite, CSS Modules, and a build step that is two Node scripts and no
        framework. Tests are Vitest with Testing Library and axe-core for accessibility rules. Everything runs on free
        tooling and deploys as static files.
      </p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 'var(--strand-space-24)' }}>
        <Badge tone="accent">React 19</Badge>
        <Badge tone="accent">TypeScript</Badge>
        <Badge tone="accent">Vite</Badge>
        <Badge tone="accent">CSS Modules</Badge>
        <Badge>Vitest</Badge>
        <Badge>axe-core</Badge>
        <Badge>MIT</Badge>
      </div>
    </>
  );
}
