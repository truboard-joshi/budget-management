import { CSSProperties, ReactNode } from "react";

export type SortDirection = "asc" | "desc" | null;
export type CellStyle<T> = CSSProperties | ((value: T[keyof T], row: T) => CSSProperties);
export type CellClassName<T> = string | ((value: T[keyof T], row: T) => string);

export interface TableColumn<T> {
  header: string;
  accessorKey: keyof T;
  sortable?: boolean;
  className?: string; // column specific classes
  textAlignment?: "start" | "center" | "end";
  width?: number | string; // in pixels or percentage
  cellStyle?: CellStyle<T>;
  cellClassName?: CellClassName<T>;
  rightIcon?: ReactNode;
  rightIconTooltip?: string;
  cell?: (row: T) => React.ReactNode;
  transform?: (value: T[keyof T]) => string | number | Date | JSX.Element;
}

export interface SortingState<T> {
  column: keyof T | null;
  direction: SortDirection;
}
