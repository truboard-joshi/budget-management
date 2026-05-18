import { Loader } from "lucide-react";
import { Fragment, useMemo, useState } from "react";
import { cn } from "../../../../utils/cn";
import Pagination from "./Pagination";
import TableHeader from "./TableHeader";
import TableSearchInput from "./TableSearchInput";
import { SortingState, TableColumn } from "./types";

export interface TableProps<T extends object> {
  data: T[];
  loading?: boolean;
  columns: TableColumn<T>[];
  className?: string;
  filterable?: boolean;
  stripped?: boolean;
  stickyHeader?: boolean;
  pagination?: {
    pageSize?: number;
    initialPage?: number;
  };
  headerSize?: "sm" | "md" | "lg" | "xl";
  expandedRows?: Set<string | number>;
  rowStyles?: (row: T, index: number) => React.CSSProperties; //Function to style the row
  onRowClick?: (row: T) => void;
  renderExpandedRow?: (row: T) => React.ReactNode;
  getRowKey?: (row: T) => string | number;
  onToggleRow?: (rowKey: string | number) => void;
}

const Table = <T extends object>({
  data,
  columns,
  loading = false,
  className = "",
  stripped = false,
  filterable = true,
  stickyHeader = false,
  pagination: paginationProps = {},
  expandedRows,
  headerSize,
  onRowClick,
  renderExpandedRow,
  getRowKey,
  rowStyles,
  onToggleRow,
}: TableProps<T>) => {
  const [sorting, setSorting] = useState<SortingState<T>>({
    column: null,
    direction: null,
  });
  const [filterText, setFilterText] = useState<string>("");
  const [lastFilterText, setLastFilterText] = useState<string>(filterText);
  const [currentPage, setCurrentPage] = useState<number>(paginationProps.initialPage || 1);
  const [internalExpandedRows, setInternalExpandedRows] = useState<Set<string | number>>(new Set());

  const isControlled = expandedRows !== undefined;
  const expandedSet = isControlled ? expandedRows : internalExpandedRows;

  const toggleRow = (rowKey: string | number) => {
    if (onToggleRow) return onToggleRow(rowKey);

    setInternalExpandedRows(prev => {
      const newSet = new Set(prev);
      newSet.has(rowKey) ? newSet.delete(rowKey) : newSet.add(rowKey);
      return newSet;
    });
  };

  const pageSize = paginationProps.pageSize || data.length;

  const getDisplayValue = <T extends object>(value: T[keyof T], column: TableColumn<T>) => (column.transform ? column.transform(value) : value);

  // Pagination
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return data.slice(startIndex, startIndex + pageSize);
  }, [data, currentPage, pageSize]);

  // Filtering & Sorting
  const processedData = useMemo(() => {
    let result = [...paginatedData];

    if (filterText) {
      result = result.filter(row =>
        columns.some(column => {
          const value = getDisplayValue(row[column.accessorKey], column);
          return String(value).toLowerCase().includes(filterText.toLowerCase());
        }),
      );
    }

    if (sorting.column && sorting.direction) {
      const column = columns.find(col => col.accessorKey === sorting.column);
      result.sort((a, b) => {
        const aVal = column?.transform ? column.transform(a[sorting.column!]) : a[sorting.column!];
        const bVal = column?.transform ? column.transform(b[sorting.column!]) : b[sorting.column!];

        if (typeof aVal === "string" && typeof bVal === "string") {
          return sorting.direction === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
        }

        if (aVal < bVal) return sorting.direction === "asc" ? -1 : 1;
        if (aVal > bVal) return sorting.direction === "asc" ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [paginatedData, filterText, sorting, columns]);

  const totalPages = Math.ceil(data.length / pageSize);

  // Reset to first page when filter changes
  if (filterText !== lastFilterText) {
    setLastFilterText(filterText);
    if (currentPage !== 1) {
      setCurrentPage(1);
    }
  }

  const handleSort = (column: keyof T) => {
    setSorting(prev => ({
      column,
      direction: prev.column === column ? (prev.direction === "asc" ? "desc" : "asc") : "asc",
    }));
  };

  return (
    <div className={`w-full ${className}`}>
      {filterable && <TableSearchInput value={filterText} onChange={setFilterText} />}

      <div className='relative overflow-x-auto border border-gray-200 rounded'>
        <table className='w-full min-w-full table-auto'>
          <thead className={cn(stickyHeader && "sticky top-0 z-10 bg-gray-100")}>
            <tr>
              {columns.map(column => (
                <TableHeader key={String(column.accessorKey)} column={column} sorting={sorting} onSort={handleSort} headerSize={headerSize} />
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr className='w-full p-1'>
                <td colSpan={columns.length} className='text-center text-sm border-t border-gray-200'>
                  <div className='flex justify-center gap-2 items-center py-2'>
                    <Loader size={20} className='animate-spin text-gray-600' />
                    <span>Loading...</span>
                  </div>
                </td>
              </tr>
            ) : processedData.length === 0 ? (
              <tr className='w-full p-1'>
                <td colSpan={columns.length} className='text-center text-sm border-t border-gray-200'>
                  No results found
                </td>
              </tr>
            ) : (
              processedData.map((row, rowIndex) => {
                const rowKey = getRowKey ? getRowKey(row) : rowIndex;

                return (
                  <Fragment key={rowKey}>
                    <tr
                      onClick={() => {
                        if (onRowClick) onRowClick(row);
                        if (renderExpandedRow) toggleRow(rowKey);
                      }}
                      style={rowStyles ? rowStyles(row, rowIndex) : {}}
                      className={cn(
                        "border-t border-gray-200",
                        stripped ? "even:bg-gray-100 hover:even:bg-gray-200 odd:hover:bg-gray-50" : null,
                        onRowClick || renderExpandedRow ? "cursor-pointer hover:bg-gray-50" : "",
                      )}>
                      {columns.map(column => {
                        const getWidthStyle = () => {
                          if (!column.width) return {};

                          // If width is a string, use it as-is (supports %, px, rem, etc.)
                          if (typeof column.width === "string") {
                            return {
                              width: column.width,
                              minWidth: column.width,
                            };
                          }

                          // If width is a number, treat it as pixels
                          return {
                            width: `${column.width}px`,
                            minWidth: `${column.width}px`,
                          };
                        };

                        return (
                          <td
                            key={String(column.accessorKey)}
                            style={{
                              ...getWidthStyle(),
                              wordBreak: "break-all",
                              ...(typeof column.cellStyle === "function" ? column.cellStyle(row[column.accessorKey], row) : column.cellStyle),
                            }}
                            className={cn("py-1 px-2 table-cell w-fit text-sm", `text-${column.textAlignment}`, column.className)}>
                            {column.cell ? column.cell(row) : String(getDisplayValue(row[column.accessorKey], column))}
                          </td>
                        );
                      })}
                    </tr>

                    {renderExpandedRow && expandedSet.has(rowKey) && (
                      <tr>
                        <td colSpan={columns.length} className='bg-gray-50 p-2'>
                          {renderExpandedRow(row)}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {paginationProps.pageSize && totalPages > 1 && <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />}
    </div>
  );
};

export default Table;
