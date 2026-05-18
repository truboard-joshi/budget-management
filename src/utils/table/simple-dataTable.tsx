import React, { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import { ChevronDown, ChevronUp, ChevronsUpDown } from "lucide-react";
import { DATE_FORMAT } from "../constants";

interface TableColumns<T> {
  title: string;
  accessorKey: keyof T;
  secondaryKey?: (keyof T)[];
  width?: string | number;
  headerAlign?: "start" | "end" | "left" | "right" | "center" | "justify";
  textAlign?: "start" | "end" | "left" | "right" | "center" | "justify";
  noSorting?: boolean;
  type?: "string" | "number" | "date";
  dateFormat?: string;
  secondaryLabel?: string;
  transform?: (value: string | number | boolean | null, secondaryKey?: T[keyof T][] | null) => string | number | React.ReactNode;
}

interface RowData {
  [key: string]: string | number | boolean | null;
}

interface SimpleDataTableProps<T> {
  title?: string;
  scrollbarOffset?: boolean;
  tableName: string;
  columns: TableColumns<T>[];
  data: T[];
  loader?: boolean;
  height?: string | number;
  maxHeight?: string | number;
  margin?: string | number;
  // padding?: string | number;
  // shadow?: string;
  // radius?: string | number;
  // bgColor?: string;
  textAlign?: "left" | "right" | "center" | "justify";
  stripped?: boolean;
  searchable?: boolean;
  stickyHeader?: boolean;
  pinnedColumns?: Array<keyof T>;
  rowClick?: (row: T) => void;
  rowDisable?: (row: T) => boolean;
  getCellBackgroundColor?: (columnKey: keyof T, value: string | number | boolean | null) => string;
  getCellTextColor?: (columnKey: keyof T, value: string | number | boolean | null) => string;
}

function Th({ children, noSorting, reversed, sorted, headerAlign = "left", onSort, width, stickyHeader }: any) {
  const Icon = sorted ? (reversed ? ChevronUp : ChevronDown) : ChevronsUpDown;

  return (
    <th
      className={`border border-gray-300 bg-gray-200 text-black font-medium p-[.5] whitespace-nowrap
        ${stickyHeader ? "sticky top-0 z-10" : ""}`}
      style={{ textAlign: headerAlign, width, minWidth: width, fontSize: "0.5rem" }}>
      {!noSorting ? (
        <button
          onClick={onSort}
          className={`px-2 py-1 hover:bg-gray-100 rounded ${
            headerAlign === "center" ? "justify-center" : headerAlign === "end" ? "justify-end" : "justify-start"
          } flex w-full items-center`}>
          <span className='font-medium text-sm flex items-center gap-1'>
            {children}
            <Icon className='w-4 h-4 self-center' strokeWidth={1.5} />
          </span>
        </button>
      ) : (
        <button
          className={`px-2 py-1 hover:bg-gray-100 rounded flex w-full ${
            headerAlign === "center" ? "justify-center" : headerAlign === "end" ? "justify-end" : "justify-start"
          }`}>
          <span className='font-medium text-sm'>{children}</span>
        </button>
      )}
    </th>
  );
}

function filterData<T extends RowData>(data: T[], search: string): T[] {
  const query = search?.toLowerCase()?.trim();
  return data.filter(item => Object.keys(item).some(key => item[key]?.toString().toLowerCase().includes(query)));
}

function sortData<T extends RowData>(data: T[], payload: { sortBy: keyof T | null; reversed: boolean; search: string }): T[] {
  const { sortBy } = payload;
  if (!sortBy) return filterData(data, payload.search);

  const sorted = [...data].sort((a, b) => {
    const aVal = a[sortBy];
    const bVal = b[sortBy];
    if (aVal == null) return 1;
    if (bVal == null) return -1;
    if (typeof aVal === "number" && typeof bVal === "number") {
      return payload.reversed ? bVal - aVal : aVal - bVal;
    }
    return payload.reversed ? String(bVal).localeCompare(String(aVal)) : String(aVal).localeCompare(String(bVal));
  });
  return filterData(sorted, payload.search);
}

const SimpleDataTable = <T extends RowData>({
  title,
  tableName,
  columns,
  data,
  loader = false,
  searchable = true,
  height = "300px",
  maxHeight,
  // padding = "p-1",
  // shadow = "shadow-xs",
  // radius = "rounded-md",
  // bgColor = "bg-white",
  stripped = false,
  scrollbarOffset = true,
  stickyHeader = false,
  rowDisable,
  getCellBackgroundColor,
  getCellTextColor,
}: SimpleDataTableProps<T>) => {
  const [search] = useState<string>("");
  const [sortedData, setSortedData] = useState(data);
  const [sortBy, setSortBy] = useState<keyof T | null>(null);
  const [reverseSortDirection, setReverseSortDirection] = useState(false);

  useEffect(() => {
    setSortedData(data || []);
  }, [data]);

  const setSorting = (field: keyof T) => {
    const reversed = field === sortBy ? !reverseSortDirection : false;
    setReverseSortDirection(reversed);
    setSortBy(field);
    setSortedData(sortData(data, { sortBy: field, reversed, search }));
  };

  const headers = columns.map((column, index) => (
    <Th
      key={index}
      noSorting={column.noSorting}
      sorted={sortBy === column.accessorKey}
      reversed={reverseSortDirection}
      headerAlign={column.headerAlign}
      onSort={() => setSorting(column.accessorKey)}
      width={column.width}
      stickyHeader={true}>
      {column.title}
    </Th>
  ));

  const rows = useMemo(
    () =>
      sortedData.map((row, rowIndex) => (
        <tr
          key={`${tableName}_${rowIndex}`}
          className={`text-xs ${stripped && rowIndex % 2 === 0 ? "bg-gray-50" : ""} ${rowDisable?.(row) ? "bg-gray-100" : ""}`}>
          {columns.map((column, colIndex) => {
            const cellValue = row[column.accessorKey];
            const secondaryValues = column.secondaryKey?.map(key => row[key]) || null;
            const transformedValue = column.transform ? column.transform(cellValue, secondaryValues) : cellValue;
            const bg = getCellBackgroundColor?.(column.accessorKey, cellValue);
            const text = getCellTextColor?.(column.accessorKey, cellValue);

            return (
              <td
                key={`${tableName}_${rowIndex}_${colIndex}`}
                className='border border-gray-300 px-1 py-1 whitespace-nowrap'
                style={{
                  backgroundColor: bg,
                  color: text,
                  textAlign: column.textAlign || "left",
                  width: column.width,
                  minWidth: column.width,
                  fontSize: "0.5rem",
                  padding: "2px 8px",
                }}>
                {column.type === "date" && typeof transformedValue === "string"
                  ? dayjs.utc(transformedValue).format(column.dateFormat || DATE_FORMAT)
                  : transformedValue ?? "-"}
              </td>
            );
          })}
        </tr>
      )),
    [sortedData],
  );

  return (
    <div style={{ marginTop: 4 }}>
      {title && <h6 className='text-base font-semibold text-truboard-primary pb-2'>{title}</h6>}

      <div className={`overflow-x-auto ${scrollbarOffset ? "pr-2" : ""}`} style={{ height: searchable ? "calc(100% - 48px)" : height, maxHeight: maxHeight }}>
        <table className='table-auto w-full border-collapse'>
          <thead className={stickyHeader ? "sticky top-0 z-10" : ""}>
            <tr>{headers}</tr>
            {columns.some(column => column.secondaryLabel) && (
              <tr>
                {columns.map((column, index) => (
                  <th
                    key={`unit-${index}`}
                    className='border border-gray-300 bg-gray-200 font-medium whitespace-nowrap text-center'
                    style={{ textAlign: column.headerAlign, width: column.width, minWidth: column.width, fontSize: "0.5rem", padding: "1px" }}>
                    {column.secondaryLabel || ""}
                  </th>
                ))}
              </tr>
            )}
          </thead>
          <tbody>
            {rows.length > 0 ? (
              rows
            ) : (
              <tr>
                <td colSpan={columns.length + 1} className='text-center py-2'>
                  {loader ? <div className='text-center'>Loading...</div> : "No data Found!"}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SimpleDataTable;
