'use client';

import React, { useState, useMemo, useCallback, KeyboardEvent } from 'react';

/**
 * Sort order type
 */
type SortOrder = 'asc' | 'desc' | null;

/**
 * Column configuration interface
 */
export interface Column<T> {
  /** Unique key for the column */
  key: keyof T | string;
  /** Display header label */
  label: string;
  /** Whether the column is sortable */
  sortable?: boolean;
  /** Custom render function for cell content */
  render?: (value: any, row: T, index: number) => React.ReactNode;
  /** CSS class name for the column */
  className?: string;
}

/**
 * DataTable props interface
 */
export interface DataTableProps<T> {
  /** Array of data items to display */
  data: T[];
  /** Column definitions */
  columns: Column<T>[];
  /** Unique identifier field for each row */
  idField?: keyof T;
  /** Whether the table is in loading state */
  isLoading?: boolean;
  /** Number of rows per page */
  pageSize?: number;
  /** CSS class name for the table container */
  className?: string;
  /** Custom empty state message */
  emptyMessage?: string;
  /** Label for the search input */
  searchLabel?: string;
  /** ARIA label for the table */
  tableAriaLabel?: string;
  /** Callback when page changes */
  onPageChange?: (page: number, pageSize: number) => void;
  /** Callback when sort changes */
  onSortChange?: (column: string, order: SortOrder) => void;
}

/**
 * DataTable Component - A feature-rich data table with sorting, pagination, and search
 *
 * @template T - The type of data items
 *
 * @example
 * ```tsx
 * interface User {
 *   id: number;
 *   name: string;
 *   email: string;
 * }
 *
 * const columns: Column<User>[] = [
 *   { key: 'id', label: 'ID', sortable: true },
 *   { key: 'name', label: 'Name', sortable: true },
 *   { key: 'email', label: 'Email', sortable: true },
 * ];
 *
 * <DataTable data={users} columns={columns} idField="id" />
 * ```
 */
export function DataTable<T extends Record<string, any>>({
  data,
  columns,
  idField = 'id' as keyof T,
  isLoading = false,
  pageSize = 10,
  className = '',
  emptyMessage = 'No data available',
  searchLabel = 'Search...',
  tableAriaLabel = 'Data table',
  onPageChange,
  onSortChange,
}: DataTableProps<T>) {
  // State management
  const [currentPage, setCurrentPage] = useState(1);
  const [sortColumn, setSortColumn] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<SortOrder>(null);
  const [searchQuery, setSearchQuery] = useState('');

  /**
   * Handle sort column change
   */
  const handleSort = useCallback(
    (columnKey: string) => {
      const column = columns.find((col) => col.key === columnKey);
      if (!column?.sortable) return;

      let newOrder: SortOrder = 'asc';
      if (sortColumn === columnKey) {
        if (sortOrder === 'asc') {
          newOrder = 'desc';
        } else if (sortOrder === 'desc') {
          newOrder = null;
        }
      }

      setSortColumn(newOrder ? columnKey : '');
      setSortOrder(newOrder);

      onSortChange?.(columnKey, newOrder);
    },
    [columns, sortColumn, sortOrder, onSortChange]
  );

  /**
   * Handle keyboard navigation for sortable headers
   */
  const handleHeaderKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTableCellElement>, columnKey: string) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleSort(columnKey);
      }
    },
    [handleSort]
  );

  /**
   * Filter and sort data
   */
  const processedData = useMemo(() => {
    let result = [...data];

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter((item) =>
        columns.some((column) => {
          const value = item[column.key as keyof T];
          return (
            value !== null &&
            value !== undefined &&
            String(value).toLowerCase().includes(query)
          );
        })
      );
    }

    // Apply sorting
    if (sortColumn && sortOrder) {
      result.sort((a, b) => {
        const aValue = a[sortColumn as keyof T];
        const bValue = b[sortColumn as keyof T];

        if (aValue === bValue) return 0;

        const comparison = aValue < bValue ? -1 : 1;
        return sortOrder === 'asc' ? comparison : -comparison;
      });
    }

    return result;
  }, [data, searchQuery, sortColumn, sortOrder, columns]);

  /**
   * Pagination calculations
   */
  const totalPages = Math.ceil(processedData.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedData = processedData.slice(startIndex, endIndex);

  /**
   * Handle page change
   */
  const handlePageChange = useCallback(
    (newPage: number) => {
      const validPage = Math.max(1, Math.min(newPage, totalPages));
      setCurrentPage(validPage);
      onPageChange?.(validPage, pageSize);
    },
    [totalPages, pageSize, onPageChange]
  );

  /**
   * Reset to first page when search query changes
   */
  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchQuery(e.target.value);
      setCurrentPage(1);
    },
    []
  );

  // Reset to first page if current page exceeds total pages
  React.useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(1);
    }
  }, [currentPage, totalPages]);

  /**
   * Render sort indicator
   */
  const renderSortIndicator = (columnKey: string) => {
    if (sortColumn !== columnKey) return null;

    return (
      <span className="ml-2" aria-hidden="true">
        {sortOrder === 'asc' ? '\u2191' : '\u2193'}
      </span>
    );
  };

  /**
   * Render pagination controls
   */
  const renderPagination = () => {
    if (totalPages <= 1) return null;

    const pageNumbers: (number | string)[] = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      if (currentPage <= 3) {
        pageNumbers.push(1, 2, 3, 4, '...', totalPages);
      } else if (currentPage >= totalPages - 2) {
        pageNumbers.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pageNumbers.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
      }
    }

    return (
      <nav
        className="flex items-center justify-center gap-2 mt-4"
        aria-label="Pagination navigation"
      >
        <button
          type="button"
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="px-3 py-2 rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          aria-label="Go to previous page"
        >
          Previous
        </button>

        {pageNumbers.map((page, index) => {
          if (page === '...') {
            return (
              <span
                key={`ellipsis-${index}`}
                className="px-3 py-2 text-gray-500"
                aria-hidden="true"
              >
                ...
              </span>
            );
          }

          const pageNum = page as number;
          const isCurrentPage = pageNum === currentPage;

          return (
            <button
              key={pageNum}
              type="button"
              onClick={() => handlePageChange(pageNum)}
              aria-current={isCurrentPage ? 'page' : undefined}
              className={`px-3 py-2 rounded-md border focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                isCurrentPage
                  ? 'border-blue-500 bg-blue-500 text-white'
                  : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
              }`}
              aria-label={`Go to page ${pageNum}`}
            >
              {pageNum}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-3 py-2 rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          aria-label="Go to next page"
        >
          Next
        </button>
      </nav>
    );
  };

  return (
    <div className={`w-full ${className}`}>
      {/* Search/Filter Input */}
      <div className="mb-4">
        <label htmlFor="dataTable-search" className="sr-only">
          {searchLabel}
        </label>
        <input
          id="dataTable-search"
          type="text"
          value={searchQuery}
          onChange={handleSearchChange}
          placeholder={searchLabel}
          className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          aria-label={searchLabel}
        />
      </div>

      {/* Table Container with horizontal scroll on mobile */}
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        {isLoading ? (
          <div className="flex items-center justify-center py-12" role="status">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" />
            <span className="ml-3 text-gray-600">Loading data...</span>
          </div>
        ) : paginatedData.length === 0 ? (
          <div className="flex items-center justify-center py-12" role="status">
            <p className="text-gray-500 text-lg">{emptyMessage}</p>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200" aria-label={tableAriaLabel}>
            <thead className="bg-gray-50">
              <tr>
                {columns.map((column) => (
                  <th
                    key={String(column.key)}
                    scope="col"
                    className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${
                      column.sortable ? 'cursor-pointer hover:bg-gray-100' : ''
                    } ${column.className || ''}`}
                    onClick={() => column.sortable && handleSort(String(column.key))}
                    onKeyDown={(e) => column.sortable && handleHeaderKeyDown(e, String(column.key))}
                    tabIndex={column.sortable ? 0 : -1}
                    aria-sort={
                      sortColumn === column.key
                        ? sortOrder === 'asc'
                          ? 'ascending'
                          : 'descending'
                        : undefined
                    }
                  >
                    <div className="flex items-center">
                      {column.label}
                      {column.sortable && renderSortIndicator(String(column.key))}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedData.map((row, rowIndex) => (
                <tr key={row[idField] || rowIndex} className="hover:bg-gray-50">
                  {columns.map((column) => (
                    <td
                      key={String(column.key)}
                      className={`px-6 py-4 whitespace-nowrap text-sm text-gray-900 ${
                        column.className || ''
                      }`}
                    >
                      {column.render
                        ? column.render(row[column.key as keyof T], row, rowIndex)
                        : String(row[column.key as keyof T] ?? '')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Results info */}
      {!isLoading && processedData.length > 0 && (
        <div className="mt-4 text-sm text-gray-600 text-center" aria-live="polite">
          Showing {startIndex + 1} to {Math.min(endIndex, processedData.length)} of{' '}
          {processedData.length} results
          {searchQuery && ` (filtered from ${data.length} total entries)`}
        </div>
      )}

      {/* Pagination */}
      {renderPagination()}
    </div>
  );
}

export default DataTable;
