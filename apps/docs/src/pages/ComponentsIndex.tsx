import { Badge, Card, CardBody, CardTitle } from '@strand/react';
import { components } from '../content/registry';

export function ComponentsIndex() {
  return (
    <>
      <p className="eyebrow">Components</p>
      <h1 className="page-title">Fourteen pieces, one vocabulary.</h1>
      <p className="page-lede">
        Each component is a typed React component with its own CSS Module, and each page shows the live component, the
        code that produced it, its props, and the accessibility decisions behind it.
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: 'var(--strand-space-16)',
        }}
      >
        {components.map((component) => (
          <a key={component.slug} href={`#/components/${component.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
            <Card interactive padding="md" style={{ height: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <CardTitle>{component.name}</CardTitle>
                <Badge>Stable</Badge>
              </div>
              <CardBody>{component.summary}</CardBody>
            </Card>
          </a>
        ))}
      </div>
    </>
  );
}
