import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  CupSoda,
} from 'lucide-react';

const getNestedValue = (obj, path) => {
  if (!obj || !path) return undefined;
  return path.split('.').reduce((acc, part) => (acc != null ? acc[part] : undefined), obj);
};

/**
 * Reusable Admin DataTable supporting search, filter dropdowns, sortable columns,
 * client-side 20/page pagination, row actions (Edit / Delete / custom), responsive
 * mobile cards, loading skeleton rows, and empty state.
 */
export default function DataTable({
  data = [],
  columns = [],
  rowKey = '_id',
  loading = false,
  pageSize = 20,

  // Search
  searchPlaceholder = 'Search...',
  searchValue,
  onSearchChange,
  searchKeys = [],

  // Filters: [{ key, label, value, onChange, options: [{ label, value }] }]
  filters = [],
  toolbarExtra = null,

  // Sorting
  defaultSortKey = '',
  defaultSortDir = 'asc',

  // Actions
  onEdit,
  onDelete,
  canEdit,
  canDelete,
  renderRowActions,

  // Mobile responsive renderer (optional; falls back to auto card view)
  renderMobileCard,

  // Empty state
  emptyTitle = 'No records found',
  emptyMessage = 'Try adjusting your search or filters, or create a new entry.',
  emptyAction = null,
}) {
  const [internalSearch, setInternalSearch] = useState('');
  const [sortKey, setSortKey] = useState(defaultSortKey);
  const [sortDir, setSortDir] = useState(defaultSortDir);
  const [currentPage, setCurrentPage] = useState(1);

  const isControlledSearch = searchValue !== undefined && typeof onSearchChange === 'function';
  const activeSearch = isControlledSearch ? searchValue : internalSearch;

  const handleSearchInput = (val) => {
    if (isControlledSearch) {
      onSearchChange(val);
    } else {
      setInternalSearch(val);
    }
    setCurrentPage(1);
  };

  // Client-side search filtering when searchKeys provided and parent uses internal or combined filtering
  const searchedData = useMemo(() => {
    if (!activeSearch || !Array.isArray(searchKeys) || searchKeys.length === 0) {
      return data;
    }
    const q = activeSearch.trim().toLowerCase();
    if (!q) return data;
    return data.filter((row) =>
      searchKeys.some((key) => {
        const val = typeof key === 'function' ? key(row) : getNestedValue(row, key);
        return val != null && String(val).toLowerCase().includes(q);
      })
    );
  }, [data, activeSearch, searchKeys]);

  // Client-side sorting when a sortable column is active
  const sortedData = useMemo(() => {
    if (!sortKey) return searchedData;
    const col = columns.find((c) => c.key === sortKey);
    if (!col) return searchedData;

    const copied = [...searchedData];
    copied.sort((a, b) => {
      const rawA = typeof col.sortValue === 'function' ? col.sortValue(a) : getNestedValue(a, sortKey);
      const rawB = typeof col.sortValue === 'function' ? col.sortValue(b) : getNestedValue(b, sortKey);

      if (rawA == null && rawB == null) return 0;
      if (rawA == null) return 1;
      if (rawB == null) return -1;

      if (typeof rawA === 'number' && typeof rawB === 'number') {
        return sortDir === 'asc' ? rawA - rawB : rawB - rawA;
      }

      if (typeof rawA === 'boolean' && typeof rawB === 'boolean') {
        return sortDir === 'asc' ? Number(rawA) - Number(rawB) : Number(rawB) - Number(rawA);
      }

      const cmp = String(rawA).localeCompare(String(rawB), undefined, { numeric: true, sensitivity: 'base' });
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return copied;
  }, [searchedData, sortKey, sortDir, columns]);

  const totalItems = sortedData.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedData = useMemo(() => {
    const startIdx = (currentPage - 1) * pageSize;
    return sortedData.slice(startIdx, startIdx + pageSize);
  }, [sortedData, currentPage, pageSize]);

  const handleSortToggle = (key) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
    setCurrentPage(1);
  };

  const hasActionsColumn = Boolean(onEdit || onDelete || renderRowActions);
  const colSpanCount = columns.length + (hasActionsColumn ? 1 : 0);

  const renderActionsCell = (row) => {
    const allowEdit = onEdit && (typeof canEdit === 'function' ? canEdit(row) : true);
    const allowDelete = onDelete && (typeof canDelete === 'function' ? canDelete(row) : true);

    return (
      <div className="flex items-center justify-end gap-1.5">
        {renderRowActions?.(row)}
        {allowEdit && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(row);
            }}
            className="p-1.5 rounded-lg bg-[#F3EADB] hover:bg-[#E2D3B8] text-[#14295A] transition-colors border border-[#E2D3B8]"
            title="Edit"
            aria-label="Edit"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
        )}
        {allowDelete && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(row);
            }}
            className="p-1.5 rounded-lg bg-[#B5443A]/10 hover:bg-[#B5443A]/20 text-[#B5443A] transition-colors border border-[#B5443A]/25"
            title="Delete"
            aria-label="Delete"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    );
  };

  const startItemNum = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItemNum = Math.min(currentPage * pageSize, totalItems);

  return (
    <div className="space-y-4">
      {/* Toolbar: Search + Filter Dropdowns + Extra */}
      {(onSearchChange !== null || filters.length > 0 || toolbarExtra) && (
        <div className="bg-[#FBF7EF] text-[#14295A] p-4 rounded-card border border-[#E2D3B8] shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            {onSearchChange !== null && (
              <div className="relative flex-1 min-w-[200px] sm:max-w-xs">
                <Search className="w-4 h-4 text-[#3A5BA0] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={activeSearch}
                  onChange={(e) => handleSearchInput(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#F3EADB] border border-[#E2D3B8] text-xs text-[#14295A] placeholder-[#8FA6D1] focus:border-[#C9A24A] focus:ring-2 focus:ring-[#C9A24A]/25 focus:outline-none"
                />
              </div>
            )}

            {filters.map((filter) => (
              <div key={filter.key} className="w-full sm:w-auto">
                <select
                  aria-label={filter.label}
                  value={filter.value}
                  onChange={(e) => {
                    filter.onChange?.(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full sm:w-auto h-9 px-3 rounded-lg bg-[#F3EADB] border border-[#E2D3B8] text-xs font-semibold text-[#14295A] focus:border-[#C9A24A] focus:ring-2 focus:ring-[#C9A24A]/25 focus:outline-none"
                >
                  {filter.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          {toolbarExtra && <div className="flex items-center gap-2 shrink-0">{toolbarExtra}</div>}
        </div>
      )}

      {/* Mobile Cards View */}
      <div className="block md:hidden space-y-3">
        {loading ? (
          Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-[#FBF7EF] p-4 rounded-card border border-[#E2D3B8] shadow-card space-y-2.5 animate-pulse"
            >
              <div className="h-4 bg-[#E2D3B8] rounded w-1/2" />
              <div className="h-3 bg-[#E2D3B8]/70 rounded w-3/4" />
              <div className="h-3 bg-[#E2D3B8]/50 rounded w-1/3" />
            </div>
          ))
        ) : paginatedData.length === 0 ? (
          <div className="bg-[#FBF7EF] text-[#14295A] rounded-card border border-[#E2D3B8] shadow-card p-8 text-center space-y-2">
            <CupSoda className="w-8 h-8 mx-auto text-[#9C7A2E]/75" />
            <h3 className="font-bold text-sm font-heading text-[#14295A]">{emptyTitle}</h3>
            <p className="text-xs text-[#3A5BA0]">{emptyMessage}</p>
            {emptyAction && <div className="pt-2">{emptyAction}</div>}
          </div>
        ) : (
          paginatedData.map((row, idx) => {
            const keyVal = typeof rowKey === 'function' ? rowKey(row) : row[rowKey] || idx;
            const actionsNode = hasActionsColumn ? renderActionsCell(row) : null;

            if (typeof renderMobileCard === 'function') {
              return <React.Fragment key={keyVal}>{renderMobileCard(row, actionsNode)}</React.Fragment>;
            }

            return (
              <div
                key={keyVal}
                className="bg-[#FBF7EF] text-[#14295A] p-4 rounded-card border border-[#E2D3B8] shadow-card space-y-2.5"
              >
                <div className="space-y-1.5">
                  {columns.map((col) => (
                    <div key={col.key} className="flex items-start justify-between gap-3 text-xs">
                      <span className="text-[11px] font-semibold text-[#3A5BA0] shrink-0">
                        {col.label}
                      </span>
                      <div className="text-right font-medium text-[#14295A] min-w-0">
                        {col.render ? col.render(row) : getNestedValue(row, col.key) ?? '—'}
                      </div>
                    </div>
                  ))}
                </div>
                {hasActionsColumn && (
                  <div className="pt-2.5 border-t border-[#E2D3B8] flex items-center justify-end">
                    {actionsNode}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block bg-[#FBF7EF] text-[#14295A] rounded-card border border-[#E2D3B8] shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F3EADB] text-[#14295A] font-bold border-b border-[#E2D3B8]">
              <tr>
                {columns.map((col) => {
                  const isSorted = sortKey === col.key;
                  return (
                    <th
                      key={col.key}
                      className={`px-4 py-3.5 whitespace-nowrap ${
                        col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'
                      } ${col.headerClassName || ''}`}
                    >
                      {col.sortable ? (
                        <button
                          type="button"
                          onClick={() => handleSortToggle(col.key)}
                          className="inline-flex items-center gap-1.5 font-bold text-[#14295A] hover:text-[#9C7A2E] transition-colors"
                        >
                          <span>{col.label}</span>
                          {isSorted ? (
                            sortDir === 'asc' ? (
                              <ArrowUp className="w-3.5 h-3.5 text-[#9C7A2E]" />
                            ) : (
                              <ArrowDown className="w-3.5 h-3.5 text-[#9C7A2E]" />
                            )
                          ) : (
                            <ArrowUpDown className="w-3.5 h-3.5 text-[#3A5BA0]/60" />
                          )}
                        </button>
                      ) : (
                        <span>{col.label}</span>
                      )}
                    </th>
                  );
                })}
                {hasActionsColumn && (
                  <th className="px-4 py-3.5 text-right whitespace-nowrap">Actions</th>
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E2D3B8]/60">
              {loading ? (
                Array.from({ length: 6 }).map((_, rowIdx) => (
                  <tr key={rowIdx} className="animate-pulse">
                    {columns.map((col) => (
                      <td key={col.key} className="px-4 py-3.5">
                        <div className="h-4 bg-[#E2D3B8]/70 rounded w-3/4" />
                      </td>
                    ))}
                    {hasActionsColumn && (
                      <td className="px-4 py-3.5">
                        <div className="h-6 bg-[#E2D3B8]/70 rounded w-16 ml-auto" />
                      </td>
                    )}
                  </tr>
                ))
              ) : paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={colSpanCount} className="px-4 py-14 text-center">
                    <div className="max-w-sm mx-auto space-y-2">
                      <CupSoda className="w-8 h-8 mx-auto text-[#9C7A2E]/75" />
                      <h3 className="font-bold text-sm font-heading text-[#14295A]">
                        {emptyTitle}
                      </h3>
                      <p className="text-xs text-[#3A5BA0]">{emptyMessage}</p>
                      {emptyAction && <div className="pt-2">{emptyAction}</div>}
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedData.map((row, idx) => {
                  const keyVal = typeof rowKey === 'function' ? rowKey(row) : row[rowKey] || idx;
                  return (
                    <tr
                      key={keyVal}
                      className="hover:bg-[#F3EADB]/60 transition-colors"
                    >
                      {columns.map((col) => (
                        <td
                          key={col.key}
                          className={`px-4 py-3.5 ${
                            col.align === 'right'
                              ? 'text-right'
                              : col.align === 'center'
                              ? 'text-center'
                              : 'text-left'
                          } ${col.cellClassName || ''}`}
                        >
                          {col.render ? col.render(row) : getNestedValue(row, col.key) ?? '—'}
                        </td>
                      ))}
                      {hasActionsColumn && (
                        <td className="px-4 py-3.5 text-right">{renderActionsCell(row)}</td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination Bar (20 / page) */}
      {!loading && totalItems > 0 && (
        <div className="bg-[#FBF7EF] text-[#14295A] px-4 py-3 rounded-card border border-[#E2D3B8] shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="text-[#3A5BA0] font-medium">
            Showing <strong className="text-[#14295A]">{startItemNum}</strong>–
            <strong className="text-[#14295A]">{endItemNum}</strong> of{' '}
            <strong className="text-[#14295A]">{totalItems}</strong>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-2.5 py-1.5 rounded-lg bg-[#F3EADB] border border-[#E2D3B8] text-[#14295A] font-semibold hover:bg-[#E2D3B8]/60 disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>

              <span className="px-2.5 py-1 font-bold text-[#14295A]">
                Page {currentPage} of {totalPages}
              </span>

              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="px-2.5 py-1.5 rounded-lg bg-[#F3EADB] border border-[#E2D3B8] text-[#14295A] font-semibold hover:bg-[#E2D3B8]/60 disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-1"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
