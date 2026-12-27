import { useEffect, useRef, useState } from 'react';
import { Switch, ToastProvider } from '@strand/react';
import { useRoute } from './lib/router';
import { components } from './content/registry';
import { Overview } from './pages/Overview';
import { Foundations } from './pages/Foundations';
import { ComponentsIndex } from './pages/ComponentsIndex';
import { ComponentPage } from './pages/ComponentPage';
import { Accessibility } from './pages/Accessibility';
import { CaseStudy } from './pages/CaseStudy';
import { ChatShowcase } from './pages/ChatShowcase';
import { SettingsScreen } from './pages/SettingsScreen';
import { SkinSwitcher, useSkin } from './skins/SkinSwitcher';

const NAV = [
  { group: 'Start', items: [{ href: '/', label: 'Overview' }] },
  {
    group: 'Foundations',
    items: [
      { href: '/foundations', label: 'Tokens' },
      { href: '/accessibility', label: 'Accessibility' },
    ],
  },
  {
    group: 'Patterns',
    items: [
      { href: '/patterns/chat', label: 'AI chat interface' },
      { href: '/patterns/settings', label: 'Settings screen' },
    ],
  },
  { group: 'Case study', items: [{ href: '/case-study', label: 'How this was built' }] },
];

function Mark() {
  return (
    <svg width="22" height="22" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M9 22V10M14 22V14M19 22V8M24 22v-6" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

function NavLinks({ route }: { route: string }) {
  const activeComponent = route.startsWith('/components/') ? route.replace('/components/', '') : null;
  return (
    <>
      {NAV.map((section) => (
        <div className="sidebar__group" key={section.group}>
          <p className="sidebar__label">{section.group}</p>
          <ul>
            {section.items.map((item) => (
              <li key={item.href}>
                <a
                  href={`#${item.href}`}
                  aria-current={route === item.href ? 'page' : undefined}
                  className="sidebar__link"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}

      <div className="sidebar__group sidebar__group--components">
        <p className="sidebar__label">Components</p>
        <ul>
          <li>
            <a href="#/components" className="sidebar__link" aria-current={route === '/components' ? 'page' : undefined}>
              All components
            </a>
          </li>
          {components.map((component) => (
            <li key={component.slug}>
              <a
                href={`#/components/${component.slug}`}
                className="sidebar__link"
                aria-current={activeComponent === component.slug ? 'page' : undefined}
              >
                {component.name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Builds the contents rail from the headings the page actually rendered, so a
 * page cannot fall out of sync with its own table of contents. The site routes
 * on the hash, so the items scroll with buttons rather than anchors that would
 * fight the router.
 */
function ContentsRail({ route }: { route: string }) {
  const [items, setItems] = useState<Array<{ id: string; label: string }>>([]);
  const [active, setActive] = useState('');

  useEffect(() => {
    const main = document.getElementById('main');
    if (!main) return;
    const headings = Array.from(main.querySelectorAll('h2'));
    const next = headings.map((heading, index) => {
      if (!heading.id) heading.id = `${slugify(heading.textContent ?? '')}-${index}`;
      return { id: heading.id, label: heading.textContent ?? '' };
    });
    setItems(next);
    setActive(next[0]?.id ?? '');

    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-88px 0px -65% 0px' },
    );
    headings.forEach((heading) => observer.observe(heading));
    return () => observer.disconnect();
  }, [route]);

  if (items.length < 2) return <div className="rail" aria-hidden="true" />;

  return (
    <nav className="rail" aria-label="On this page">
      <p className="rail__label">On this page</p>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              className="rail__link"
              aria-current={active === item.id ? 'true' : undefined}
              onClick={() => {
                document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                setActive(item.id);
              }}
            >
              {item.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function renderRoute(route: string) {
  if (route === '/' || route === '') return <Overview />;
  if (route === '/foundations') return <Foundations />;
  if (route === '/components') return <ComponentsIndex />;
  if (route.startsWith('/components/')) return <ComponentPage slug={route.replace('/components/', '')} />;
  if (route === '/accessibility') return <Accessibility />;
  if (route === '/patterns/chat') return <ChatShowcase />;
  if (route === '/patterns/settings') return <SettingsScreen />;
  if (route === '/case-study') return <CaseStudy />;
  return <Overview />;
}

export function App() {
  const route = useRoute();
  const [dark, setDark] = useState(false);
  const [skin, setSkin] = useSkin();
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  }, [dark]);

  return (
    <ToastProvider>
      <a
        className="skip-link"
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          mainRef.current?.focus();
        }}
      >
        Skip to content
      </a>

      <header className="topbar">
        <a className="brand" href="#/">
          <span className="brand__mark">
            <Mark />
          </span>
          <span className="brand__word">strand</span>
          <span className="brand__version">v0.1.0</span>
        </a>
        <div className="topbar__right">
          <SkinSwitcher skin={skin} onChange={setSkin} />
          <Switch checked={dark} onCheckedChange={setDark} label="Dark theme" size="sm" showLabel={false} />
          <span className="topbar__hint">Dark theme</span>
        </div>
      </header>

      <details className="mobile-nav">
        <summary className="mobile-nav__summary">
          <span>Browse the docs</span>
          <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false">
            <path d="M2 4.5 6 8.5 10 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </summary>
        <nav className="mobile-nav__panel" aria-label="Documentation">
          <NavLinks route={route} />
        </nav>
      </details>

      <div className="shell">
        <nav className="sidebar" aria-label="Documentation">
          <NavLinks route={route} />
        </nav>

        <main id="main" tabIndex={-1} ref={mainRef} className="content">
          {renderRoute(route)}
        </main>

        <ContentsRail route={route} />
      </div>

      <footer className="site-footer">
        <p>
          Strand is an original, generic design system built as a public portfolio piece. It is not affiliated
          with, and contains no code from, any employer's product.
        </p>
        <p className="site-footer__meta">MIT licensed · React 19 · TypeScript · built with Vite</p>
      </footer>
    </ToastProvider>
  );
}
