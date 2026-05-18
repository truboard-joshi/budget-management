import { memo, useMemo } from "react";
import { BudgetRevisionListData } from "../services/dataTypes";
import dayjs from "dayjs";
import { History } from "lucide-react";
import { Input } from "../../../layouts/tailwind/common";

interface RevisionDetailsBarProps {
  revision: BudgetRevisionListData;
  isVisible: boolean;
  onToggle: () => void;
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  numSites?: number;
}

/** Formats "YYYY-MM-DD..." → "DD MMM YYYY" */
function formatDate(dateString: string): string {
  if (!dateString) return "-";
  return dayjs(dateString).format("DD MMM YYYY");
}

export const RevisionDetailsBar = memo(function RevisionDetailsBar({
  revision,
  isVisible,
  onToggle,
  searchQuery = "",
  onSearchChange,
  numSites,
}: RevisionDetailsBarProps) {
  const sitesCount = useMemo(
    () => numSites ?? revision?.num_sites ?? 0,
    [numSites, revision?.num_sites],
  );

  if (!isVisible || !revision) return null;

  return (
    <div className="sticky top-0 z-20 flex items-center gap-3 py-2 px-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-md">
      {/* History Icon - blue, clickable, also toggles table */}
      <button
        type="button"
        onClick={onToggle}
        className="flex items-center justify-center shrink-0 cursor-pointer"
        title="Toggle revisions"
      >
        <History size={18} className="text-truboard-primary-900" />
      </button>

      {/* Rev Button - clicking this also toggles the table */}
      <button
        type="button"
        onClick={onToggle}
        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-truboard-primary-900 text-white hover:bg-truboard-primary-700 transition-colors shrink-0"
      >
        Revision {revision.revision_number}
      </button>

      {/* Effective Date */}
      <span className="text-sm text-gray-500 dark:text-gray-400 shrink-0">
        Effective&nbsp;
        <span className="font-medium text-gray-800 dark:text-gray-200">
          {formatDate(revision.applicable_from)}
        </span>
      </span>

      {/* Uploaded Date */}
      <span className="text-sm text-gray-500 dark:text-gray-400 shrink-0">
        Uploaded&nbsp;
        <span className="font-medium text-gray-800 dark:text-gray-200">
          {formatDate(revision.created_at)}
        </span>
      </span>

      {/* Uploaded By */}
      <span className="text-sm text-gray-500 dark:text-gray-400 shrink-0">
        By&nbsp;
        <span className="font-medium text-gray-800 dark:text-gray-200">
          {revision.created_by || "-"}
        </span>
      </span>

      {/* Plants count - inline after By */}
      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 shrink-0">
        {sitesCount}&nbsp;plants
      </span>

      {/* Search Bar - pushed to far right */}
      <div className="ml-auto w-48 shrink-0">
        <Input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange?.(e.target.value)}
          placeholder="Search plants..."
          className="pl-2 text-xs h-7"
        />
      </div>
    </div>
  );
});

RevisionDetailsBar.displayName = "RevisionDetailsBar";
