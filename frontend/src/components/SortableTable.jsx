import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import { PageLoader, EmptyState } from './ui.jsx';

/**
 * Data table with ascending and descending sorting on any column marked
 * sortable, which the brief asks for on every listing.
 *
 * columns: [{ key, header, sortable, render?, className? }]
 * sort:    { sortBy, order }
 * onSort:  (key) => void   toggles direction when the same key is clicked again
 */
export default function SortableTable({
  columns,
  rows,
  sort,
  onSort,
  loading = false,
  emptyTitle = 'Nothing to show',
  emptyDescription = 'Try adjusting your filters.',
  getRowKey = (row, i) => row.id ?? i,
  onRowClick,
}) {
  if (loading) return <PageLoader />;
  if (!rows.length) return <EmptyState title={emptyTitle} description={emptyDescription} />;

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => {
              const isActive = sort?.sortBy === col.key;
              const nextOrder = isActive && sort.order === 'asc' ? 'descending' : 'ascending';

              return (
                <th
                  key={col.key}
                  scope="col"
                  className={col.className}
                  aria-sort={isActive ? (sort.order === 'asc' ? 'ascending' : 'descending') : 'none'}
                >
                  {col.sortable === false ? (
                    col.header
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSort(col.key)}
                      aria-label={`Sort by ${col.header}, ${nextOrder}`}
                      className={`inline-flex items-center gap-1 rounded transition-colors hover:text-ink ${
                        isActive ? 'text-ink' : ''
                      }`}
                    >
                      {col.header}
                      {isActive ? (
                        sort.order === 'asc' ? (
                          <ArrowUp className="h-3 w-3" />
                        ) : (
                          <ArrowDown className="h-3 w-3" />
                        )
                      ) : (
                        <ChevronsUpDown className="h-3 w-3 text-zinc-300" />
                      )}
                    </button>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>

        <tbody>
          {rows.map((row, i) => (
            <tr
              key={getRowKey(row, i)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={onRowClick ? 'cursor-pointer' : undefined}
            >
              {columns.map((col) => (
                <td key={col.key} className={col.cellClassName}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
