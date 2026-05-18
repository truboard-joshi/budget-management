import { BudgetDetailResponse, BudgetPeriod } from "../services/dataTypes";

export const getFinancialYears = (data: BudgetPeriod[]) => {
  const fySet = new Set<string>();

  data.forEach((item) => {
    const [yearStr, monthStr] = item.period.split("-");
    const year = Number(yearStr);
    const month = Number(monthStr);

    let startYear = year;
    let endYear = year;

    if (month >= 4) {
      startYear = year;
      endYear = year + 1;
    } else {
      startYear = year - 1;
      endYear = year;
    }

    const fy = `FY ${startYear}-${String(endYear).slice(-2)}`;
    fySet.add(fy);
  });

  return Array.from(fySet).sort();
};

export const getFYFromPeriod = (period: string) => {
  const date = new Date(period + "-01");
  const year = date.getFullYear();
  const month = date.getMonth() + 1;

  let startYear;
  let endYear;

  if (month >= 4) {
    startYear = year;
    endYear = year + 1;
  } else {
    startYear = year - 1;
    endYear = year;
  }

  return `FY ${startYear}-${String(endYear).slice(-2)}`;
};

export const buildTableRows = (
  filteredDetails: BudgetDetailResponse[],
  selectedFinancialYear?: string,
  parameterKeys: string[] = [],
  monthKeys: string[] = [],
) => {
  return filteredDetails.map((detail, index) => {
    const filteredData = selectedFinancialYear
      ? detail.data.filter(
          (item) => getFYFromPeriod(item.period) === selectedFinancialYear,
        )
      : detail.data;

    // Build a quick lookup map: period (YYYY-MM) → data item
    const periodMap = new Map(filteredData.map((item) => [item.period, item]));

    const row: Record<string, unknown> = {
      rowNumber: index + 1,
      name: detail.site_name || "-",
      type: detail.site_type || "-",
      mso_type: detail.mso_type || "-",
      mso_group_name: detail.mso_group_name || "-",
    };

    parameterKeys.forEach((key) => {
      if (monthKeys.length > 0) {
        // Map over all expected months in order; show null (renders as "—") if no data for that month
        row[key] = monthKeys.map((monthKey) => {
          const item = periodMap.get(monthKey);
          const raw = item?.parameters?.[key];
          return raw != null ? Number((raw as number).toFixed(2)) : null;
        });
      } else {
        row[key] = filteredData.map((item) => {
          const raw = item.parameters?.[key];
          return raw != null ? Number((raw as number).toFixed(2)) : null;
        });
      }
    });

    return row;
  });
};

export const getFinancialYearDates = (
  fy?: string,
  dateInput?: string | Date,
) => {
  // If FY string is provided like "FY 2023-24"
  if (fy) {
    const match = fy.match(/FY\s*(\d{4})-(\d{2})/);

    if (match) {
      const startYear = Number(match[1]);
      const endYear = Number(`20${match[2]}`);

      return {
        start_date: `${startYear}-04-01`,
        end_date: `${endYear}-03-31`,
      };
    }
  }

  // If date is provided → calculate FY from date
  if (dateInput) {
    const date = new Date(dateInput);
    const year = date.getFullYear();
    const month = date.getMonth() + 1; // Jan = 1

    const startYear = month >= 4 ? year : year - 1;
    const endYear = startYear + 1;

    return {
      start_date: `${startYear}-04-01`,
      end_date: `${endYear}-03-31`,
    };
  }

  // Fallback → current financial year
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth() + 1;

  const startYear = month >= 4 ? year : year - 1;
  const endYear = startYear + 1;

  return {
    start_date: `${startYear}-04-01`,
    end_date: `${endYear}-03-31`,
  };
};

export const getFullFinancialYearMonths = (
  financialYear: string,
): {
  key: string;
  label: string;
}[] => {
  if (!financialYear) return [];

  const startYear = parseInt(financialYear.split(" ")[1].split("-")[0]);
  const months: { key: string; label: string }[] = [];
  const start = new Date(startYear, 3); // April

  for (let i = 0; i < 12; i++) {
    const d = new Date(start.getFullYear(), start.getMonth() + i);

    const monthLabel = d.toLocaleString("en-US", { month: "short" });
    const yearShort = d.getFullYear().toString().slice(-2);

    months.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      label: `${monthLabel}-${yearShort}`,
    });
  }

  return months;
};

/**
 * Returns the current financial year string, e.g. "FY 2025-26".
 */
export const getCurrentFY = (): string => {
  const today = new Date();
  const month = today.getMonth() + 1;
  const year = today.getFullYear();
  const startYear = month >= 4 ? year : year - 1;
  return `FY ${startYear}-${String(startYear + 1).slice(-2)}`;
};

/**
 * Returns the default FY for a given budget type.
 */
export const getDefaultFYForBudgetType = (_budgetType: string): string => {
  return getCurrentFY();
};
