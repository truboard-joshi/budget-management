import { useMemo, useState, useCallback, memo } from "react";
import { useSelector } from "react-redux";
import dayjs from "dayjs";
import { ChevronUp, ChevronDown, Loader2 } from "lucide-react";
import { Button, Card, Select } from "../../../components/common";
import { getFinancialYears } from "../utils";
import { BudgetDetailResponse, BudgetType } from "../services/dataTypes";
import { selectBudgetManagementLoaders } from "../services/selectors";

type SortDirection = "asc" | "desc";
type SortableKey = "name" | "type";

interface SortConfig {
  key: SortableKey;
  direction: SortDirection;
}

interface BudgetDetailsTableProps {
  revisionDetails: BudgetDetailResponse[] | null;
  activeBudgetType: BudgetType;
  generationSubtypes: string[];
  selectedSubtype: string;
  onSubtypeChange: (subtype: string) => void;
  selectedFinancialYear: string;
  onFinancialYearChange: (year: string) => void;
  months?: string[];
  sortedData?: any[];
  currentTableHeaders?: {
    mainHeaders: { colSpan: number; label: string }[];
    dataKeys: string[];
  };
  handleBudgetExport: () => void;
}

function formatTableTitle(
  activeBudgetType: BudgetType,
  selectedSubtype: string,
  revisionNumber: string | number | undefined,
  applicableFrom: string | undefined,
): string {
  const typeLabel =
    activeBudgetType === "generation"
      ? `${activeBudgetType.toUpperCase()} - (${selectedSubtype})`
      : activeBudgetType.toUpperCase();

  const revision = revisionNumber ?? "-";
  const date = applicableFrom
    ? dayjs(applicableFrom).format("DD/MM/YYYY")
    : "-";

  return `${typeLabel} Budget Details - Revision ${revision} (Effective: ${date})`;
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

  if (isActive && sortConfig?.direction === "desc") {
    return <ChevronDown className={cls} />;
  }
  return <ChevronUp className={cls} />;
});
SortIcon.displayName = "SortIcon";

// Memoised table row — only re-renders when its own data changes
interface TableRowProps {
  plant: any;
  dataKeys: string[];
  rowIndex: number;
}

const TableRow = memo(({ plant, dataKeys, rowIndex }: TableRowProps) => (
  <tr className="hover:bg-gray-50 even:bg-gray-50/40">
    <td className="px-3 py-2 border sticky left-0 bg-white z-10">
      {plant.rowNumber}
    </td>
    <td className="px-3 py-2 border sticky left-[60px] bg-white z-10 font-medium">
      {plant.name}
    </td>
    <td className="px-3 py-2 border sticky left-[220px] bg-white z-10">
      {plant.type}
    </td>
    {dataKeys.map((dataKey) =>
      plant[dataKey]?.map((value: any, i: number) => (
        <td
          key={`${dataKey}-${rowIndex}-${i}`}
          className="px-3 py-2 border text-center whitespace-nowrap"
        >
          {value ?? "—"}
        </td>
      )),
    )}
  </tr>
));
TableRow.displayName = "TableRow";

export const BudgetDetailsTable = memo(function BudgetDetailsTable({
  revisionDetails,
  activeBudgetType,
  generationSubtypes,
  selectedSubtype,
  onSubtypeChange,
  selectedFinancialYear,
  onFinancialYearChange,
  months = [],
  sortedData = [],
  currentTableHeaders,
  handleBudgetExport,
}: BudgetDetailsTableProps) {
  const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);
  const loaders = useSelector(selectBudgetManagementLoaders);

  const handleSort = useCallback((key: SortableKey) => {
    setSortConfig((prev) =>
      prev?.key === key && prev.direction === "asc"
        ? { key, direction: "desc" }
        : { key, direction: "asc" },
    );
  }, []);

  const handleSortName = useCallback(() => handleSort("name"), [handleSort]);
  const handleSortType = useCallback(() => handleSort("type"), [handleSort]);

  // Avoid repeated .find() on every render
  const activeRevisionDetails = useMemo(() => {
    if (!revisionDetails?.length) return null;
    if (activeBudgetType === "generation" && selectedSubtype) {
      return (
        revisionDetails.find(
          (item) => item.subtype_label === selectedSubtype,
        ) ?? revisionDetails[0]
      );
    }
    return revisionDetails[0];
  }, [revisionDetails, activeBudgetType, selectedSubtype]);

  // getFinancialYears can be expensive — only recompute when detail data changes
  const financialYears = useMemo(
    () => getFinancialYears(activeRevisionDetails?.data ?? []),
    [activeRevisionDetails],
  );

  // Memoised select options — stable references prevent Select re-renders
  const subtypeOptions = useMemo(
    () => generationSubtypes.map((s) => ({ value: s, label: s })),
    [generationSubtypes],
  );

  const financialYearOptions = useMemo(
    () => Array.from(financialYears).map((y) => ({ value: y, label: y })),
    [financialYears],
  );

  // Pure sort — only reruns when data or sort config changes
  const sortedTableData = useMemo(
    () => sortRows(sortedData, sortConfig),
    [sortedData, sortConfig],
  );

  // Title string — only recompute when revision metadata changes
  const tableCardTitle = useMemo(
    () =>
      formatTableTitle(
        activeBudgetType,
        selectedSubtype,
        activeRevisionDetails?.revision_number,
        activeRevisionDetails?.applicable_from,
      ),
    [activeBudgetType, selectedSubtype, activeRevisionDetails],
  );

  // Empty-state colspan — stable value, not recomputed on sort changes
  const emptyColSpan =
    3 + (currentTableHeaders?.dataKeys.length ?? 0) * (months.length ?? 0);

  const tableSideButtons = (
    <Button
      color="secondary"
      size="sm"
      onClick={handleBudgetExport}
      disabled={loaders.exportTable}
    >
      {loaders.exportTable ? (
        <span className="flex items-center gap-1">
          <Loader2 size={12} className="animate-spin" />
          Exporting...
        </span>
      ) : (
        "Export"
      )}
    </Button>
  );

  return (
    <Card
      title={tableCardTitle}
      titlePadding="pl-0"
      sideButtons={tableSideButtons}
      className="mt-2"
    >
      {/* Filters — only rendered for generation budget */}
      {activeBudgetType === "generation" && (
        <div className="flex items-center gap-2 mb-2 p-0.5">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold whitespace-nowrap">
              Select Subtype:
            </p>
            <Select
              className="w-44"
              placeholder="Generation Subtype"
              data={subtypeOptions}
              value={selectedSubtype}
              onChange={onSubtypeChange as (value: string | string[]) => void}
            />
          </div>

          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold whitespace-nowrap">
              Financial Year:
            </p>
            <Select
              className="w-44"
              placeholder="Financial Year"
              data={financialYearOptions}
              value={selectedFinancialYear}
              onChange={
                onFinancialYearChange as (value: string | string[]) => void
              }
            />
          </div>
        </div>
      )}

      {/* Table */}
      <div className="w-full border rounded-md overflow-x-auto overflow-y-auto max-h-[500px]">
        <table className="text-sm border-collapse min-w-[1400px] w-full">
          <thead className="sticky top-0 z-20 bg-truboard-primary-900 text-white">
            <tr>
              {/* Row number — pinned */}
              <th
                rowSpan={2}
                className="px-3 py-2 border text-left sticky left-0 z-30 bg-truboard-primary-900 min-w-[60px]"
              >
                #
              </th>

              {/* Plant name — sortable, pinned */}
              <th
                rowSpan={2}
                onClick={handleSortName}
                className="px-3 py-2 border text-left cursor-pointer sticky left-[60px] z-30 bg-truboard-primary-900 min-w-[160px]"
              >
                <div className="flex items-center gap-1">
                  Plant Name
                  <SortIcon columnKey="name" sortConfig={sortConfig} />
                </div>
              </th>

              {/* Type — sortable, pinned */}
              <th
                rowSpan={2}
                onClick={handleSortType}
                className="px-3 py-2 border text-left cursor-pointer sticky left-[220px] z-30 bg-truboard-primary-900 min-w-[120px]"
              >
                <div className="flex items-center gap-1">
                  Type
                  <SortIcon columnKey="type" sortConfig={sortConfig} />
                </div>
              </th>

              {/* Dynamic metric headers */}
              {currentTableHeaders?.mainHeaders.map((header, i) => (
                <th
                  key={i}
                  colSpan={header.colSpan}
                  className="px-3 py-2 border text-center"
                >
                  {header.label}
                </th>
              ))}
            </tr>

            {/* Month sub-headers */}
            <tr>
              {currentTableHeaders?.dataKeys.map((dataKey) =>
                months.map((m) => (
                  <th
                    key={`${dataKey}-${m}`}
                    className="px-3 py-2 border whitespace-nowrap"
                  >
                    {m}
                  </th>
                )),
              )}
            </tr>
          </thead>

          <tbody>
            {sortedTableData.length ? (
              sortedTableData.map((plant, index) => (
                <TableRow
                  key={plant.rowNumber ?? index}
                  plant={plant}
                  dataKeys={currentTableHeaders?.dataKeys ?? []}
                  rowIndex={index}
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
          </tbody>
        </table>
      </div>
    </Card>
  );
});

BudgetDetailsTable.displayName = "BudgetDetailsTable";
