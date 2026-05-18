import { useMemo, useState, useCallback, memo, useEffect } from "react";
import { ChevronUp, ChevronDown, ChevronLeft } from "lucide-react";
import { Card } from "../../../layouts/tailwind/common";
// import { getFinancialYears } from "../utils";
import { BudgetDetailResponse, BudgetType } from "../services/dataTypes";

type SortDirection = "asc" | "desc";
type SortableKey = "name" | "type" | "mso_type" | "mso_group_name";

interface SortConfig {
  key: SortableKey;
  direction: SortDirection;
}

interface BudgetDetailsTableProps {
  noData: boolean;
  revisionDetails: BudgetDetailResponse[] | null;
  activeBudgetType: BudgetType;
  selectedSubtype: string;
  selectedFinancialYear: string;
  onFinancialYearChange: (year: string) => void;
  months?: string[];
  sortedData?: any[];
  currentTableHeaders?: {
    mainHeaders: { colSpan: number; label: string }[];
    dataKeys: string[];
  };
}

function sortRows(data: any[], config: SortConfig | null): any[] {
  if (!config) return data;

  const { key, direction } = config;
  const multiplier = direction === "asc" ? 1 : -1;

  return [...data].sort((a, b) => {
    const aVal: string = a[key] ?? "";
    const bVal: string = b[key] ?? "";
    return aVal < bVal ? -multiplier : aVal > bVal ? multiplier : 0;
  });
}

interface SortIconProps {
  columnKey: SortableKey;
  sortConfig: SortConfig | null;
}

const SortIcon = memo(({ columnKey, sortConfig }: SortIconProps) => {
  const isActive = sortConfig?.key === columnKey;
  const cls = `w-4 h-4 ${isActive ? "text-blue-400" : "text-gray-400"}`;
  if (isActive && sortConfig?.direction === "desc")
    return <ChevronDown className={cls} />;
  return <ChevronUp className={cls} />;
});
SortIcon.displayName = "SortIcon";

interface TableRowProps {
  plant: any;
  dataKeys: string[];
  rowIndex: number;
  collapsedIndices: Set<number>;
  isMso?: boolean;
}

const TableRow = memo(
  ({ plant, dataKeys, rowIndex, collapsedIndices, isMso }: TableRowProps) => (
    <tr className="hover:bg-gray-50 even:bg-gray-50/40">
      <td className="px-2 py-1 border sticky left-0 bg-white z-10 font-medium min-w-40">
        {plant.name}
      </td>

      <td className="px-2 py-1 border sticky left-40 bg-white z-10 min-w-28">
        {plant.type}
      </td>

      {isMso && (
        <>
          <td className="px-2 py-1 border sticky left-[272px] bg-white z-10 min-w-32 whitespace-nowrap">
            {plant.mso_type}
          </td>
          <td className="px-2 py-1 border sticky left-[400px] bg-white z-10 min-w-32 whitespace-nowrap">
            {plant.mso_group_name}
          </td>
        </>
      )}

      {dataKeys.map((dataKey, groupIdx) => {
        const values = plant[dataKey] ?? [];

        if (collapsedIndices.has(groupIdx)) {
          return (
            <td
              key={`${dataKey}-${rowIndex}-collapsed-${groupIdx}`}
              className="border w-8 min-w-[32px] max-w-[32px] bg-gray-50/60"
            />
          );
        }

        return values.map((value: any, i: number) => (
          <td
            key={`${dataKey}-${rowIndex}-${groupIdx}-${i}`}
            className="px-2 py-1 border text-center whitespace-nowrap"
          >
            {value ?? "-"}
          </td>
        ));
      })}
    </tr>
  ),
);
TableRow.displayName = "TableRow";

export const BudgetDetailsTable = memo(function BudgetDetailsTable({
  noData,
  revisionDetails,
  activeBudgetType,
  selectedSubtype,
  selectedFinancialYear,
  onFinancialYearChange,
  months = [],
  sortedData = [],
  currentTableHeaders,
}: BudgetDetailsTableProps) {
  const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);
  // Accordion: track which single group index is expanded (null = all collapsed)
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  // Derive collapsedIndices from expandedIndex for the rest of the render logic
  const collapsedIndices = useMemo(() => {
    const dataKeys = currentTableHeaders?.dataKeys ?? [];
    const set = new Set<number>();
    dataKeys.forEach((_, i) => {
      if (i !== expandedIndex) set.add(i);
    });
    return set;
  }, [expandedIndex, currentTableHeaders?.dataKeys]);

  const handleSort = useCallback((key: SortableKey) => {
    setSortConfig((prev) =>
      prev?.key === key && prev.direction === "asc"
        ? { key, direction: "desc" }
        : { key, direction: "asc" },
    );
  }, []);

  const handleSortName = useCallback(() => handleSort("name"), [handleSort]);
  const handleSortType = useCallback(() => handleSort("type"), [handleSort]);

  const handleToggleCollapse = useCallback((groupIdx: number) => {
    // Always open the clicked group; never close the last open one
    setExpandedIndex(groupIdx);
  }, []);

  // Reset to first group expanded whenever the revision or subtype changes
  useEffect(() => {
    setExpandedIndex(0);
  }, [revisionDetails, selectedSubtype]);

  // const financialYears = useMemo(() => {
  //   if (!revisionDetails?.length) return [];
  //   // Collect periods from ALL entries matching the current subtype filter
  //   // so that every site's date range contributes to the FY dropdown.
  //   const relevantDetails =
  //     activeBudgetType === "generation" && selectedSubtype
  //       ? revisionDetails.filter(
  //           (item) => item.subtype_label === selectedSubtype,
  //         )
  //       : revisionDetails;

  //   const allPeriods = relevantDetails.flatMap((detail) => detail.data);
  //   return getFinancialYears(allPeriods);
  // }, [revisionDetails, activeBudgetType, selectedSubtype]);

  // const financialYearOptions = useMemo(() => {
  //   return Array.from(financialYears)
  //     .sort((a, b) => {
  //       // Extract start year (FY 2026-27 → 2026)
  //       const getStartYear = (fy: string) =>
  //         parseInt(fy.split(" ")[1]?.split("-")[0]);

  //       return getStartYear(b) - getStartYear(a); // DESC
  //     })
  //     .map((y) => ({ value: y, label: y }));
  // }, [financialYears]);

  const financialYearOptions = useMemo(() => {
    const today = new Date();
    const month = today.getMonth() + 1;
    const year = today.getFullYear();
    const currentStartYear = month >= 4 ? year : year - 1;

    const options: { value: string; label: string }[] = [];
    for (let offset = 5; offset >= -5; offset--) {
      const startYear = currentStartYear - offset;
      const endYear = startYear + 1;
      const fy = `FY ${startYear}-${String(endYear).slice(-2)}`;
      options.push({ value: fy, label: fy });
    }
    return options;
  }, []);

  const sortedTableData = useMemo(
    () => sortRows(sortedData, sortConfig),
    [sortedData, sortConfig],
  );

  const dataKeys = currentTableHeaders?.dataKeys ?? [];
  const mainHeaders = currentTableHeaders?.mainHeaders ?? [];

  // FIX: Track whether at least one group is expanded.
  // This drives rowSpan on pinned columns and whether the second <tr> renders.
  // When ALL groups are collapsed, rowSpan must be 1 and the second <tr> must
  // not exist — otherwise browsers create phantom space / misalignment.
  const hasExpandedGroup = useMemo(
    () => dataKeys.some((_, i) => !collapsedIndices.has(i)),
    [dataKeys, collapsedIndices],
  );

  const isMso = activeBudgetType === "mso";

  const emptyColSpan = useMemo(() => {
    const fixedCols = isMso ? 4 : 2;
    return (
      fixedCols +
      dataKeys.reduce(
        (sum, _, idx) => sum + (collapsedIndices.has(idx) ? 1 : months.length),
        0,
      )
    );
  }, [dataKeys, months.length, collapsedIndices, isMso]);

  useEffect(() => {
    if (!financialYearOptions.length) return;

    const exists = financialYearOptions.some(
      (opt) => opt.value === selectedFinancialYear,
    );

    if (!exists) {
      onFinancialYearChange(financialYearOptions[0].value);
    }
  }, [financialYearOptions, selectedFinancialYear, onFinancialYearChange]);

  return (
    <Card className="mt-2">
      {/* Table */}
      <div className="w-full border rounded-md overflow-x-auto overflow-y-auto max-h-[500px]">
        {/* <table className="text-sm min-w-[1400px] w-full border-separate border-spacing-0"> */}
        <table
          className={`text-sm w-full border-separate border-spacing-0 ${noData ? "" : "min-w-[1400px]"}`}
        >
          <thead className="sticky top-0 z-40 bg-truboard-primary-900 text-white shadow-md [background-clip:padding-box]">
            {/* ── Row 1: pinned columns + group headers ── */}
            <tr>
              {/* Plant name — sortable, pinned */}
              <th
                // FIX: rowSpan=2 only when a second header row will actually exist.
                // If all groups are collapsed there is no second <tr>, so rowSpan
                // must be 1 to avoid the browser creating phantom empty space.
                rowSpan={hasExpandedGroup ? 2 : 1}
                onClick={handleSortName}
                className="px-2 py-1 border text-left cursor-pointer sticky left-0 z-50 bg-truboard-primary-900 min-w-40"
              >
                <div className="flex items-center gap-1">
                  Plant Name
                  <SortIcon columnKey="name" sortConfig={sortConfig} />
                </div>
              </th>

              {/* Type — sortable, pinned */}
              <th
                rowSpan={hasExpandedGroup ? 2 : 1}
                onClick={handleSortType}
                className="px-2 py-1 border text-left cursor-pointer sticky left-40 z-50 bg-truboard-primary-900 min-w-28"
              >
                <div className="flex items-center gap-1">
                  Type
                  <SortIcon columnKey="type" sortConfig={sortConfig} />
                </div>
              </th>

              {/* MSO-only: MSO Type & MSO Group Name */}
              {isMso && (
                <>
                  <th
                    rowSpan={hasExpandedGroup ? 2 : 1}
                    onClick={() => handleSort("mso_type")}
                    className="px-2 py-1 border text-left cursor-pointer sticky left-[272px] z-50 bg-truboard-primary-900 min-w-32 whitespace-nowrap"
                  >
                    <div className="flex items-center gap-1">
                      MSO Type
                      <SortIcon columnKey="mso_type" sortConfig={sortConfig} />
                    </div>
                  </th>
                  <th
                    rowSpan={hasExpandedGroup ? 2 : 1}
                    onClick={() => handleSort("mso_group_name")}
                    className="px-2 py-1 border text-left cursor-pointer sticky left-[400px] z-50 bg-truboard-primary-900 min-w-32 whitespace-nowrap"
                  >
                    <div className="flex items-center gap-1">
                      MSO Group Name
                      <SortIcon
                        columnKey="mso_group_name"
                        sortConfig={sortConfig}
                      />
                    </div>
                  </th>
                </>
              )}

              {mainHeaders.map((header, groupIdx) => {
                const isCollapsed = collapsedIndices.has(groupIdx);

                return isCollapsed ? (
                  // FIX: collapsed cell uses rowSpan=2 only when a second row
                  // exists (i.e. at least one other group is expanded). When
                  // every group is collapsed there is no second <tr> at all, so
                  // rowSpan must be 1.
                  <th
                    key={groupIdx}
                    rowSpan={hasExpandedGroup ? 2 : 1}
                    onClick={() => handleToggleCollapse(groupIdx)}
                    title={`Expand: ${header.label}`}
                    className="border cursor-pointer bg-truboard-primary-900 transition-colors w-8 min-w-[32px] max-w-[32px] p-0 select-none group"
                  >
                    <div className="flex flex-col items-center justify-start h-full py-2 gap-1.5">
                      <ChevronLeft
                        size={12}
                        className="flex-shrink-0 opacity-60 group-hover:opacity-100 rotate-180 transition-all"
                      />
                      <span
                        className="text-xs font-medium leading-none whitespace-nowrap overflow-hidden"
                        style={{
                          writingMode: "vertical-rl",
                          textOrientation: "mixed",
                          transform: "rotate(180deg)",
                          maxHeight: "100px",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {header.label}
                      </span>
                    </div>
                  </th>
                ) : (
                  // Expanded header
                  <th
                    key={groupIdx}
                    colSpan={months.length}
                    onClick={() => handleToggleCollapse(groupIdx)}
                    title="Click to collapse"
                    className="px-2 py-1 border text-center cursor-pointer select-none bg-truboard-primary-900 transition-colors group"
                  >
                    <div className="flex items-center justify-center gap-1.5">
                      <span>{header.label}</span>
                      <ChevronDown
                        size={13}
                        className="flex-shrink-0 opacity-60 group-hover:opacity-100 transition-opacity"
                      />
                    </div>
                  </th>
                );
              })}
            </tr>

            {/* ── Row 2: month sub-headers ──
                FIX: Only rendered when at least one group is expanded.
                Rendering an empty <tr> while pinned columns have rowSpan=2
                causes browsers to create phantom space and misalign headers.
                Collapsed groups already occupy row-2 space via rowSpan=2
                on their row-1 cell, so we skip them here (return null). */}
            {hasExpandedGroup && (
              <tr>
                {mainHeaders.map((_, groupIdx) => {
                  if (collapsedIndices.has(groupIdx)) return null;

                  const dataKey = dataKeys[groupIdx];
                  return months.map((m) => (
                    <th
                      key={`${dataKey}-${m}-${groupIdx}`}
                      className="px-2 py-1 border whitespace-nowrap"
                    >
                      {m}
                    </th>
                  ));
                })}
              </tr>
            )}
          </thead>

          {/* <tbody>
            {sortedTableData.length ? (
              sortedTableData.map((plant, index) => (
                <TableRow
                  key={plant.rowNumber ?? index}
                  plant={plant}
                  dataKeys={dataKeys}
                  rowIndex={index}
                  collapsedIndices={collapsedIndices}
                  isMso={isMso}
                />
              ))
            ) : (
              <tr>
                <td
                  className="px-3 py-2 border text-center text-gray-500"
                  colSpan={emptyColSpan}
                >
                  No budget data available.
                </td>
              </tr>
            )}
          </tbody> */}

          <tbody>
            {noData ? (
              <tr>
                <td className="p-0" colSpan={emptyColSpan}>
                  <div className="flex items-center justify-center m-2 p-6 rounded-lg bg-gray-100 dark:bg-gray-900/20 border border-gray-200 dark:border-gray-800">
                    <div className="text-center text-gray-800 dark:text-gray-200 max-w-md">
                      <p className="font-semibold text-base">
                        No Data Available
                      </p>
                      <p className="text-sm mt-2 leading-relaxed">
                        No budget details found for the selected revision.
                        Please try another revision, financial period, or budget
                        type.
                      </p>
                    </div>
                  </div>
                </td>
              </tr>
            ) : sortedTableData.length ? (
              sortedTableData.map((plant, index) => (
                <TableRow
                  key={plant.rowNumber ?? index}
                  plant={plant}
                  dataKeys={dataKeys}
                  rowIndex={index}
                  collapsedIndices={collapsedIndices}
                  isMso={isMso}
                />
              ))
            ) : (
              <tr>
                <td className="p-0" colSpan={emptyColSpan}>
                  <div className="flex items-center justify-center m-2 p-6 rounded-lg bg-gray-100 dark:bg-gray-900/20 border border-gray-200 dark:border-gray-800">
                    <div className="text-center text-gray-800 dark:text-gray-200 max-w-md">
                      <p className="font-semibold text-base">No Data Found</p>
                      <p className="text-sm mt-2 leading-relaxed">
                        No plants match your search. Try a different keyword.
                      </p>
                    </div>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
});

BudgetDetailsTable.displayName = "BudgetDetailsTable";
