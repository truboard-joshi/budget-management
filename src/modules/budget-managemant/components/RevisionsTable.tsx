import { useMemo, useCallback, memo } from "react";
import React from "react";
import { Card } from "../../../layouts/tailwind/common";
import Table from "../../../layouts/tailwind/common/table";
import { TableColumn } from "../../../layouts/tailwind/common/table/types";
import { BudgetRevisionListData } from "../services/dataTypes";
import { Eye, EyeOff, ChevronDown } from "lucide-react";

import { RevisionDetailsBar } from "./RevisionDetailsBar";

interface RevisionsTableProps {
  loaders: boolean;
  fetchingDetails: boolean;
  activeBudgetType: string;
  revisionsList: BudgetRevisionListData[];
  hasMore: boolean;
  onRevisionClick: (revision: BudgetRevisionListData) => void;
  selectedRevisionSlug: string | null;
  setSelectedRevisionSlug: (slug: string | null) => void;
  fetchMoreRevisions: () => void;
  isDetailsExpanded: boolean;
  onExpandDetailsToggle: () => void;
  detailsContent?: React.ReactNode;
  numSites?: number;
  searchQuery: string;
  onSearchChange: (val: string) => void;
}

type RevisionTableRow = BudgetRevisionListData;

/** Formats "YYYY-MM-DD..." → "DD-MM-YYYY" */
function formatDate(dateString: string): string {
  if (!dateString) return "-";
  const [year, month, day] = dateString.slice(0, 10).split("-");
  return `${day}-${month}-${year}`;
}

interface VisibilityActionProps {
  row: RevisionTableRow;
  isSelected: boolean;
  disabled?: boolean;
  onToggle: (row: RevisionTableRow) => void;
}

/** Visibility Toggle Button */
const VisibilityAction = memo(
  ({ row, isSelected, disabled, onToggle }: VisibilityActionProps) => {
    const handleClick = () => {
      if (disabled) return;
      onToggle(row);
    };

    return (
      <button
        type="button"
        disabled={disabled || isSelected}
        onClick={handleClick}
        className={`flex items-center gap-1 ${
          disabled || isSelected
            ? "cursor-not-allowed opacity-50"
            : "cursor-pointer"
        }`}
      >
        {isSelected ? (
          <EyeOff size={24} className="text-truboard-primary" />
        ) : (
          <Eye size={24} className="text-truboard-primary" />
        )}
      </button>
    );
  },
);

VisibilityAction.displayName = "VisibilityAction";

/** Main Table Component */
export const RevisionsTable = memo(function RevisionsTable({
  loaders,
  fetchingDetails,
  activeBudgetType,
  revisionsList,
  hasMore,
  onRevisionClick,
  selectedRevisionSlug,
  setSelectedRevisionSlug,
  fetchMoreRevisions,
  isDetailsExpanded,
  onExpandDetailsToggle,
  detailsContent,
  numSites,
  searchQuery,
  onSearchChange,
}: RevisionsTableProps) {
  /** Toggle visibility */
  const handleToggleVisibility = useCallback(
    (row: RevisionTableRow) => {
      setSelectedRevisionSlug(row.id);
      onRevisionClick(row);
    },
    [setSelectedRevisionSlug, onRevisionClick],
  );

  /* Filtered data */
  const revisionData = useMemo(
    () =>
      revisionsList.filter(
        (r) => r.triggered_by_budget_type === activeBudgetType,
      ),
    [revisionsList, activeBudgetType],
  );

  /* Search-filtered revision data (applied inside the expanded table) */
  const filteredRevisionData = useMemo(() => {
    if (!searchQuery.trim()) return revisionData;
    const q = searchQuery.toLowerCase();
    return revisionData.filter(
      (r) =>
        String(r.revision_number).includes(q) ||
        r.created_by?.toLowerCase().includes(q) ||
        r.applicable_from?.includes(q) ||
        r.created_at?.includes(q),
    );
  }, [revisionData, searchQuery]);

  /* Columns */
  const revisionColumns = useMemo((): TableColumn<RevisionTableRow>[] => {
    const highlightClass = (_: unknown, row: RevisionTableRow) =>
      row.id === selectedRevisionSlug ? "bg-truboard-secondary/20" : "";

    return [
      {
        header: "Date",
        accessorKey: "created_at",
        sortable: true,
        textAlignment: "start",
        transform: (value) => formatDate(value as string),
        cellClassName: highlightClass,
      },
      {
        header: "Revision",
        accessorKey: "revision_number",
        sortable: true,
        textAlignment: "start",
        cellClassName: highlightClass,
        cell: (row) => (
          <span className="flex items-center gap-1.5">
            {row.revision_number}
            {row.id === selectedRevisionSlug && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-truboard-primary-900 text-white">
                ACTIVE
              </span>
            )}
          </span>
        ),
      },
      {
        header: "Effective Date",
        accessorKey: "applicable_from",
        sortable: true,
        textAlignment: "start",
        transform: (value) => formatDate(value as string),
        cellClassName: highlightClass,
      },
      {
        header: "Uploaded By",
        accessorKey: "created_by",
        sortable: true,
        textAlignment: "start",
        cell: (row) => row.created_by || "-",
        cellClassName: highlightClass,
      },
      {
        header: "Action",
        accessorKey: "id",
        sortable: false,
        cellClassName: highlightClass,
        cell: (row) => {
          const isSelected = row.id === selectedRevisionSlug;

          // FIX: disable only active row during fetch
          const isDisabled = fetchingDetails && row.id === selectedRevisionSlug;

          return (
            <VisibilityAction
              row={row}
              isSelected={isSelected}
              disabled={isDisabled || fetchingDetails}
              onToggle={handleToggleVisibility}
            />
          );
        },
      },
    ];
  }, [selectedRevisionSlug, handleToggleVisibility, fetchingDetails]);

  return (
    <Card title="Budgets Revisions" titlePadding="pl-0">
      {/* No data state */}
      {!loaders && revisionData.length === 0 && (
        <div className="flex items-center justify-center py-10 text-sm text-gray-500 dark:text-gray-400">
          No revision data found for this budget type.
        </div>
      )}

      {/* Revision Details Bar - Rev button toggles the table */}
      {selectedRevisionSlug && revisionData.length > 0 && (
        <RevisionDetailsBar
          revision={revisionData.find((r) => r.id === selectedRevisionSlug)!}
          isVisible={true}
          onToggle={onExpandDetailsToggle}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          numSites={numSites}
        />
      )}

      {/* Revisions Table - Show only when expanded */}
      {isDetailsExpanded && (
        <div className="overflow-auto max-h-[50vh] [&>div>div]:overflow-x-clip">
          <Table<RevisionTableRow>
            data={filteredRevisionData}
            columns={revisionColumns}
            stickyHeader
            filterable={false}
            headerClassName="bg-truboard-primary-900 text-white" // TODO: Update table
            loading={loaders}
          />
          {hasMore && (
            <button
              type="button"
              onClick={fetchMoreRevisions}
              className="w-full flex items-center justify-center gap-1 py-2 text-xs text-truboard-primary-900 hover:bg-gray-50 border-t"
            >
              <ChevronDown size={14} />
              Load more
            </button>
          )}
        </div>
      )}
      {/* Budget Details Table rendered inline below revisions */}
      {detailsContent}
    </Card>
  );
});

RevisionsTable.displayName = "RevisionsTable";
