export interface PropRow {
  name: string;
  type: string;
  default?: string;
  description: string;
}

export function PropsTable({ rows }: { rows: PropRow[] }) {
  return (
    <div className="table-wrap">
      <table className="props-table">
        <caption className="visually-hidden">Component props</caption>
        <thead>
          <tr>
            <th scope="col">Prop</th>
            <th scope="col">Type</th>
            <th scope="col">Default</th>
            <th scope="col">Notes</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <th scope="row">
                <code>{row.name}</code>
              </th>
              <td data-label="Type">
                <code>{row.type}</code>
              </td>
              <td data-label="Default">{row.default ? <code>{row.default}</code> : <span className="muted">—</span>}</td>
              <td data-label="Notes">{row.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
