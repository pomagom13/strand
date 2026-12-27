import { Badge } from '@strand/react';
import { CodeBlock } from '../components/CodeBlock';
import { PropsTable } from '../components/PropsTable';
import { components, getComponent } from '../content/registry';

export function ComponentPage({ slug }: { slug: string }) {
  const doc = getComponent(slug);

  if (!doc) {
    return (
      <>
        <p className="eyebrow">Components</p>
        <h1 className="page-title">Not found</h1>
        <p className="page-lede">There is no component at that address.</p>
        <a href="#/components">Back to all components</a>
      </>
    );
  }

  const index = components.findIndex((component) => component.slug === slug);
  const previous = components[index - 1];
  const next = components[index + 1];

  return (
    <>
      <p className="eyebrow">Components</p>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
        <h1 className="page-title" style={{ margin: 0 }}>
          {doc.name}
        </h1>
        <Badge tone="accent">Stable</Badge>
      </div>
      <p className="page-lede">{doc.summary}</p>

      {doc.examples.map((example) => (
        <section key={example.title}>
          <h2 className="section">{example.title}</h2>
          <div className="example">
            <div className="example__head">
              <span className="example__title">Live</span>
            </div>
            <div className={`example__stage${example.layout === 'stack' ? ' example__stage--stack' : ''}`}>
              {example.render()}
            </div>
          </div>
          <CodeBlock code={example.code} />
        </section>
      ))}

      <h2 className="section">Props</h2>
      <PropsTable rows={doc.props} />

      <h2 className="section">Accessibility</h2>
      <ul className="notes">
        {doc.a11y.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>

      {doc.keyboard ? (
        <>
          <h3 className="subsection">Keyboard</h3>
          <div className="table-wrap">
            <table className="props-table">
              <caption className="visually-hidden">Keyboard interactions</caption>
              <thead>
                <tr>
                  <th scope="col">Key</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {doc.keyboard.map((row) => (
                  <tr key={row.keys}>
                    <th scope="row">
                      <kbd>{row.keys}</kbd>
                    </th>
                    <td>{row.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}

      <nav
        aria-label="Component pagination"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: 16,
          marginTop: 'var(--strand-space-48)',
          paddingTop: 'var(--strand-space-16)',
          borderTop: '1px solid var(--strand-border)',
          fontSize: 'var(--strand-text-size-14)',
        }}
      >
        <span>{previous ? <a href={`#/components/${previous.slug}`}>← {previous.name}</a> : null}</span>
        <span>{next ? <a href={`#/components/${next.slug}`}>{next.name} →</a> : null}</span>
      </nav>
    </>
  );
}
