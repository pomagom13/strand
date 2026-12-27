import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Avatar, Badge, Table } from './index';
import type { TableColumn } from './index';

interface Member {
  id: string;
  name: string;
  role: string;
}

const columns: Array<TableColumn<Member>> = [
  {
    key: 'member',
    header: 'Member',
    sortable: true,
    render: (row) => (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        <Avatar name={row.name} size="sm" />
        {row.name}
      </span>
    ),
  },
  {
    key: 'role',
    header: 'Role',
    sortable: true,
    render: (row) => <Badge tone="accent">{row.role}</Badge>,
  },
];

const rows: Member[] = [
  { id: '1', name: 'Nadia Rahman', role: 'Owner' },
  { id: '2', name: 'Ibrahim Saleh', role: 'Editor' },
];

describe('Table', () => {
  it('renders a caption, headers and React-node cells', () => {
    render(<Table columns={columns} rows={rows} getRowId={(row) => row.id} caption="Workspace members" />);
    expect(screen.getByRole('table', { name: 'Workspace members' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /Member/ })).toBeInTheDocument();
    expect(screen.getByText('Nadia Rahman')).toBeInTheDocument();
    expect(screen.getByText('Owner')).toBeInTheDocument();
  });

  it('reports sort state and asks for a change', async () => {
    const onSortChange = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(
      <Table
        columns={columns}
        rows={rows}
        getRowId={(row) => row.id}
        caption="Workspace members"
        sort={{ key: 'member', direction: 'ascending' }}
        onSortChange={onSortChange}
      />,
    );
    expect(screen.getByRole('columnheader', { name: /Member/ })).toHaveAttribute('aria-sort', 'ascending');
    expect(screen.getByRole('columnheader', { name: /Role/ })).toHaveAttribute('aria-sort', 'none');

    await user.click(screen.getByRole('button', { name: /Member/ }));
    expect(onSortChange).toHaveBeenCalledWith({ key: 'member', direction: 'descending' });

    rerender(
      <Table
        columns={columns}
        rows={rows}
        getRowId={(row) => row.id}
        caption="Workspace members"
        sort={{ key: 'role', direction: 'ascending' }}
        onSortChange={onSortChange}
      />,
    );
    expect(screen.getByRole('columnheader', { name: /Role/ })).toHaveAttribute('aria-sort', 'ascending');
  });

  it('shows an empty state that spans the table', () => {
    render(
      <Table
        columns={columns}
        rows={[]}
        getRowId={(row) => row.id}
        caption="Workspace members"
        emptyState="No members match that search."
      />,
    );
    expect(screen.getByText('No members match that search.')).toBeInTheDocument();
  });
});
