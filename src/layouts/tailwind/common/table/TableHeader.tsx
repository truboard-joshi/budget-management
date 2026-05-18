import { ReactNode } from "react";
import { ChevronDown, ChevronsUpDown, ChevronUp } from "lucide-react";
import { SortingState, TableColumn } from "./types";
import { cn } from "../../../../utils/cn";

const headerSizeClasses: Record<string, string> = {
  sm: "text-sm",
  md: "text-md",
  lg: "text-lg",
  xl: "text-xl",
};

const TableHeader = <T extends object>({
  column,
  sorting,
  onSort,
  headerSize = "sm",
  rightIcon,
  rightIconTooltip,
}: {
  column: TableColumn<T>;
  sorting: SortingState<T>;
  onSort: (column: keyof T) => void;
  headerSize?: "sm" | "md" | "lg" | "xl";
  rightIcon?: ReactNode;
  rightIconTooltip?: string; // 👈 accept tooltip
}) => {
  const isSorted = sorting.column === column.accessorKey;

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
    <th
      className={cn("p-1 text-md font-bold cursor-pointer transition-colors table-cell", headerSizeClasses[headerSize])}
      style={getWidthStyle()}
      onClick={() => column.sortable !== false && onSort(column.accessorKey)}>
      <div className={cn("flex items-center gap-2", `justify-${column.textAlignment}`)}>
        {/* Header text */}
        <span>{column.header}</span>

        {rightIcon && rightIconTooltip && (
          <div className='relative group ml-1 cursor-pointer inline-flex items-center'>
            {rightIcon}
            {/* Tooltip */}
            <div className='absolute top-full left-1/2 -translate-x-1/2 mt-2 hidden group-hover:block whitespace-nowrap bg-gray-800 text-white text-xs rounded px-2 py-1 shadow-lg z-50'>
              {rightIconTooltip}
              {/* Arrow */}
              <div className='absolute bottom-full left-1/2 -translate-x-1/2 w-2 h-2 bg-gray-800 rotate-45'></div>
            </div>
          </div>
        )}

        {/* Sorting icon */}
        {column.sortable !== false && (
          <span className='text-gray-400'>
            {isSorted && sorting.direction === "asc" && <ChevronUp size={14} />}
            {isSorted && sorting.direction === "desc" && <ChevronDown size={14} />}
            {!isSorted && <ChevronsUpDown size={14} className='' />}
          </span>
        )}
      </div>
    </th>
  );
};

export default TableHeader;
