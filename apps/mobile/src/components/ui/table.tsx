import React from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { Text } from './core/text';
import { Searchbar } from './searchbar';

// Data-driven table API (compatible with bna-library demos)
export type TableAlign = 'left' | 'center' | 'right';
export type TableColumn<T> = {
  id: string;
  header: string;
  accessorKey: keyof T | string;
  sortable?: boolean;
  filterable?: boolean;
  minWidth?: number;
  align?: TableAlign;
  cell?: (value: any, row: T, index: number) => React.ReactNode;
};

type DataTableProps<T> = {
  data: T[];
  columns: TableColumn<T>[];
  pageSize?: number;
  pagination?: boolean;
  loading?: boolean;
  emptyMessage?: string;
  searchPlaceholder?: string;
};

export type TableProps<T = any> =
  | ({ children: React.ReactNode; className?: string } & Partial<
      DataTableProps<T>
    >)
  | (DataTableProps<T> & { className?: string; children?: never });

function getCellAlignClass(align?: TableAlign) {
  switch (align) {
    case 'center':
      return 'items-center';
    case 'right':
      return 'items-end';
    default:
      return 'items-start';
  }
}

const TableWrapper = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <View
    className={`overflow-hidden rounded-xl border border-neutral-200 dark:border-neutral-700 ${className}`}
  >
    {children}
  </View>
);

export function Table<T = any>(props: TableProps<T>) {
  const {
    className = '',
    // data-driven props
    data,
    columns,
    pageSize = 5,
    pagination = false,
    loading = false,
    emptyMessage = 'No data',
    searchPlaceholder,
  } = props as DataTableProps<T> & { className?: string };

  const [query, setQuery] = React.useState('');
  const [page, setPage] = React.useState(1);
  const [sortBy, setSortBy] = React.useState<string | undefined>(undefined);
  const [sortDir, setSortDir] = React.useState<'asc' | 'desc'>('asc');

  const hasDataMode = Array.isArray(data) && Array.isArray(columns);

  // Normalize inputs so hooks run unconditionally (no conditional hooks)
  const cols = React.useMemo(
    () => (Array.isArray(columns) ? (columns as TableColumn<T>[]) : []),
    [columns],
  );
  const rows = React.useMemo(
    () => (Array.isArray(data) ? (data as T[]) : []),
    [data],
  );

  // search filter
  const filtered = React.useMemo(() => {
    if (!query) return rows;
    const q = query.toLowerCase();
    return rows.filter((row: any) => {
      return cols.some((c) => {
        const key = c.accessorKey as any;
        const val = (row?.[key] ?? '').toString().toLowerCase();
        return val.includes(q);
      });
    });
  }, [query, rows, cols]);

  // sorting
  const sorted = React.useMemo(() => {
    if (!sortBy) return filtered;
    const col = cols.find((c) => c.id === sortBy);
    if (!col) return filtered;
    const key = col.accessorKey as any;
    const out = [...filtered].sort((a: any, b: any) => {
      const av = a?.[key];
      const bv = b?.[key];
      if (av == null && bv == null) return 0;
      if (av == null) return -1;
      if (bv == null) return 1;
      if (typeof av === 'number' && typeof bv === 'number') {
        return av - bv;
      }
      return String(av).localeCompare(String(bv));
    });
    return sortDir === 'asc' ? out : out.reverse();
  }, [filtered, sortBy, sortDir, cols]);

  // pagination
  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * pageSize;
  const end = start + pageSize;
  const pageRows = pagination ? sorted.slice(start, end) : sorted;

  if (!hasDataMode) {
    // children mode (backward compatible)
    return (
      <TableWrapper className={className}>
        {(props as any).children}
      </TableWrapper>
    );
  }

  const toggleSort = (col: TableColumn<T>) => {
    if (!col.sortable) return;
    if (sortBy !== col.id) {
      setSortBy(col.id);
      setSortDir('asc');
    } else {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    }
  };

  return (
    <TableWrapper className={className}>
      {/* Search bar */}
      {searchPlaceholder ? (
        <View className="border-b border-neutral-200 p-3 dark:border-neutral-700">
          <Searchbar
            value={query}
            onChangeText={setQuery}
            placeholder={searchPlaceholder}
            keepFocusOnChange
          />
        </View>
      ) : null}

      {/* Header */}
      <View className={'bg-neutral-50 dark:bg-neutral-800'}>
        <View className={'flex-row items-center px-4 py-3'}>
          {cols.map((c) => (
            <Pressable
              key={c.id}
              onPress={() => toggleSort(c)}
              disabled={!c.sortable}
              className={`flex-1 ${getCellAlignClass(c.align)}`}
              style={{ minWidth: c.minWidth }}
              accessibilityRole={c.sortable ? 'button' : undefined}
            >
              <Text className="text-sm font-semibold opacity-80">
                {c.header}
                {sortBy === c.id ? (sortDir === 'asc' ? ' ▲' : ' ▼') : ''}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Body */}
      {loading ? (
        <View className="items-center justify-center px-4 py-12">
          <ActivityIndicator />
          <Text className="mt-2 opacity-70">Loading…</Text>
        </View>
      ) : pageRows.length === 0 ? (
        <View className="items-center justify-center px-4 py-12">
          <Text className="opacity-70">{emptyMessage}</Text>
        </View>
      ) : (
        <View>
          {pageRows.map((row: any, rowIndex: number) => (
            <View
              key={rowIndex}
              className={
                'flex-row items-center border-t border-neutral-200 px-4 py-3 dark:border-neutral-700'
              }
            >
              {cols.map((c) => {
                const key = c.accessorKey as any;
                const value = row?.[key];
                let content: React.ReactNode;
                if (c.cell) {
                  const node = c.cell(value, row, rowIndex);
                  if (React.isValidElement(node)) {
                    content = node;
                  } else if (node == null || node === false) {
                    content = null;
                  } else {
                    content = <Text className="text-base">{String(node)}</Text>;
                  }
                } else {
                  content = <Text className="text-base">{String(value)}</Text>;
                }
                return (
                  <View
                    key={c.id}
                    className={`flex-1 ${getCellAlignClass(c.align)}`}
                    style={{ minWidth: c.minWidth }}
                  >
                    {content}
                  </View>
                );
              })}
            </View>
          ))}
        </View>
      )}

      {/* Pagination */}
      {pagination && totalPages > 1 ? (
        <View className="border-t border-neutral-200 px-4 py-3 dark:border-neutral-700">
          <View className="flex-row items-center justify-between">
            <Pressable
              onPress={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-neutral-300 px-3 py-1.5 dark:border-neutral-700"
              accessibilityRole="button"
            >
              <Text>Prev</Text>
            </Pressable>
            <Text className="opacity-70">
              Page {currentPage} of {totalPages}
            </Text>
            <Pressable
              onPress={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-lg border border-neutral-300 px-3 py-1.5 dark:border-neutral-700"
              accessibilityRole="button"
            >
              <Text>Next</Text>
            </Pressable>
          </View>
        </View>
      ) : null}
    </TableWrapper>
  );
}

// Simple building blocks retained for basic markup usage
export type TableHeaderProps = {
  children: React.ReactNode;
  className?: string;
};
export function TableHeader({ children, className = '' }: TableHeaderProps) {
  return (
    <View className={`bg-neutral-50 dark:bg-neutral-800 ${className}`}>
      {children}
    </View>
  );
}

export type TableRowProps = { children: React.ReactNode; className?: string };
export function TableRow({ children, className = '' }: TableRowProps) {
  return (
    <View
      className={`flex-row items-center border-t border-neutral-200 px-4 py-3 dark:border-neutral-700 ${className}`}
    >
      {children}
    </View>
  );
}

export type TableCellProps = { children: React.ReactNode; className?: string };
export function TableCell({ children, className = '' }: TableCellProps) {
  return (
    <View className={`flex-1 ${className}`}>
      <Text className="text-base">{children}</Text>
    </View>
  );
}

export default Table;
