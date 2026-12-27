import type { ReactNode } from 'react';
import { cx } from '../utils/cx';
import styles from './Table.module.css';

export type SortDirection = 'ascending' | 'descending';

export interface TableColumn<Row> {
  key: string;
  header: string;
  /** Renders the cell. It can return any node: an avatar, a badge, a button. */
  render?: (row: Row) => ReactNode;
  sortable?: boolean;
  align?: 'start' | 'end';
  width?: string;
  /**
   * Secondary columns are hidden below 720px so a phone does not have to
   * scroll a table sideways. Use it only for detail the row can be opened to see.
   */
  priority?: 'primary' | 'secondary';
}

export interface TableSort {
  key: string;
  direction: SortDirection;
}

export interface TableProps<Row> {
  columns: Array<TableColumn<Row>>;
  rows: Row[];
  getRowId: (row: Row) => string;
  /** Accessible name for the table. Rendered as a caption. */
  caption: string;
  /** Controlled sort. Sorting itself is the caller's job: the table only asks. */
  sort?: TableSort | null;
  onSortChange?: (sort: TableSort) => void;
  /** Shown in a single full-width cell when there are no rows. */
  emptyState?: ReactNode;
  dense?: boolean;
}

/**
 * A data table. Cells take any node, so a consumer composes a member cell out
 * of Avatar and text without the table knowing what a member is. Sorting is
 * controlled: the header announces the state and asks for a change, and the
 * caller decides what that means for its own data.
 */
export function Table<Row>({
  columns,
  rows,
  getRowId,
  caption,
  sort = null,
  onSortChange,
  emptyState,
  dense = false,
}: TableProps<Row>) {
  return (
    <div className={styles.wrap}>
      <table className={cx(styles.table, dense && styles.dense)}>
        <caption className={styles.caption}>{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => {
              const active = sort?.key === column.key;
              const ariaSort = !column.sortable ? undefined : active ? sort!.direction : 'none';
              return (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={ariaSort}
                  style={column.width ? { width: column.width } : undefined}
                  data-priority={column.priority === 'secondary' ? 'secondary' : undefined}
                  className={cx(column.align === 'end' && styles.end)}
                >
                  {column.sortable ? (
                    <button
                      type="button"
                      className={cx(styles.sortButton, active && styles.sortButtonActive)}
                      onClick={() =>
                        onSortChange?.({
                          key: column.key,
                          direction: active && sort?.direction === 'ascending' ? 'descending' : 'ascending',
                        })
                      }
                    >
                      {column.header}
                      <svg
                        className={styles.sortIcon}
                        data-active={active || undefined}
                        data-direction={active ? sort?.direction : undefined}
                        viewBox="0 0 10 10"
                        width="9"
                        height="9"
                        aria-hidden="true"
                        focusable="false"
                      >
                        <path d="M5 1.5 9 8H1z" fill="currentColor" />
                      </svg>
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td className={styles.empty} colSpan={columns.length}>
                {emptyState ?? 'No results.'}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={getRowId(row)}>
                {columns.map((column) => (
                  <td
                    key={column.key}
                    data-priority={column.priority === 'secondary' ? 'secondary' : undefined}
                    className={cx(column.align === 'end' && styles.end)}
                  >
                    {column.render ? column.render(row) : null}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
