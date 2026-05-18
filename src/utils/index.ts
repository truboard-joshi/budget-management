import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
import quarterOfYear from "dayjs/plugin/quarterOfYear";
import html2canvas from "html2canvas";
// import domtoimage from "dom-to-image";
import jsPDF from "jspdf";
import lodash from "lodash";
import { exportComponentAsJPEG, exportComponentAsPNG } from "react-component-export-image";
// import { FilterDurations } from "../modules/dashboards/operation-dashboard/cleaning/components/filterDatesLogics";
// import { GenerationBridgeData, GenerationLossData } from "../modules/dashboards/performance-v2/summary/services/dataTypes";
import { ACTION_TYPE_PREFIX } from "./constants";
import { showToast } from "../layouts/tailwind/common/Toast";
import { CustomAPIResponseError } from "../services/errors";

// Permission utility functions
export const checkPermission = (permissions: string[] | null, permission: string): boolean => {
  if (!permissions || !Array.isArray(permissions)) return false;
  return permissions.includes(permission);
};

export const checkRemarksPermissions = (permissions: string[] | null) => {
  const hasViewAccess = checkPermission(permissions, "dashboard.remarks.view_access");
  const hasEditAccess = checkPermission(permissions, "dashboard.remarks.edit_access");
  const hasCreateAccess = checkPermission(permissions, "dashboard.remarks.create_access");
  const canEdit = hasEditAccess;
  const canCreate = hasCreateAccess;
  const canView = hasViewAccess || hasEditAccess || hasCreateAccess;
  return {
    canView,
    canEdit,
    canCreate,
  };
};

export const TRUBOARD_PRIMARY = "#001D56";
export const getCurrentFinancialYear = () => {
  const currentDate = dayjs();
  const currentYear = currentDate.year();
  const financialYearStart = dayjs(`${currentYear}-04-01`);
  let financialYear;

  if (currentDate.isBefore(financialYearStart)) {
    financialYear = `${currentYear}`;
  } else {
    financialYear = `${currentYear + 1}`;
  }
  return `FY-${financialYear.slice(-2)}`;
};

export const getFinancialYearFromDate = (dateInput: string | Date): string => {
  const date = new Date(dateInput);

  const year = date.getFullYear();
  const month = date.getMonth() + 1; // JS months are 0-based

  const startYear = month >= 4 ? year : year - 1;
  const endYear = startYear + 1;

  // Format: FY 2025-26
  const shortEndYear = String(endYear).slice(-2);

  return `FY ${startYear}-${shortEndYear}`;
};

export const convertStringWithUnderscore = (stringWithUnderscore: string) => {
  const normalText = stringWithUnderscore.replace(/_/g, " ");
  const capitalizedText = normalText.charAt(0).toUpperCase() + normalText.slice(1);
  return capitalizedText;
};

export const capitalizeText = (string: string) => {
  return string.replace(/\b\w/g, char => char.toUpperCase());
};

export const processFilterValues = (filters: string[]) => {
  if (filters.length > 2) {
    return filters.slice(0, 2).join(", ") + " + " + (filters.length - 2);
  } else {
    return filters?.join(", ");
  }
};

export const getFinancialYears = (count: number = 2): string[] => {
  const today = dayjs();
  const currentMonth = today.month();
  let currentYear = today.year();

  if (currentMonth < 6) {
    currentYear -= 1;
  }

  const fiscalYears: string[] = [];

  for (let i = -count; i <= count; i++) {
    const year = currentYear + i;
    const fiscalYearLabel = `FY-${String(year + 1).slice(-2)}`;
    fiscalYears.push(fiscalYearLabel);
  }

  return fiscalYears;
};

export const getKeyByValue = (object: { [key: string]: string }, value: string): string | undefined => {
  return Object.keys(object).find(key => object[key] === value);
};

export const stringWithoutUnderScore = (input: string): string => {
  // Split the input string by underscores and process each segment
  const words = input.split("_").map(word => {
    // Check if the word ends with "rs"
    if (word.endsWith("rs")) {
      return word.slice(0, -2).charAt(0).toUpperCase() + word.slice(0, -2).slice(1).toLowerCase();
    } else {
      // Capitalize the first letter of each word
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    }
  });

  // Join the processed words into a single string
  return words.join(" ");
};


interface TransformedData {
  key: string;
  value: number | null;
  transBar: number;
}

export const filterAndTransformData = (
  data: { [key: string]: number | null },
  excludeKeys: string[],
  divisor: number = 1,
  resetIndex?: number,
  resetKey?: string,
  passNull?: boolean,
): TransformedData[] => {
  if (!data) return [];

  return Object.entries(data)
    .filter(([key]) => !excludeKeys.includes(key) && !key.includes("%")) // filter out % keys
    .reduce<TransformedData[]>((acc, [key, value], index, array) => {
      value = passNull ? null : value && lodash.round(value / divisor, 2);
      const transBar =
        key === resetKey || index === resetIndex || index === array.length - 1 ? 0 : index === 0 ? 0 : acc[index - 1].transBar + (acc[index - 1].value ?? 0);
      acc.push({ key, value, transBar });
      return acc;
    }, []);
};

export const areAllPropertiesZero = (obj: { [key: string]: string | number }) => {
  return Object.values(obj).every(value => value === 0);
};

export const areAllPropertiesFalsy = (obj: Record<string, unknown>) => Object.values(obj).every(v => !v);

export const exportChartAsJPG = (chartRef: any, fileName: string) => {
  exportComponentAsJPEG(chartRef, { fileName });
};

export const exportChartAsPNG = (chartRef: any, fileName: string) => {
  exportComponentAsPNG(chartRef, { fileName });
};

export const getBackgroundColor = (value: string | number | boolean | null) => {
  if (value === "On-Time Payment") {
    return "#43dd69";
  } else if (value === "Overdue") {
    return "#ea8b5b";
  } else if (value === "Due") {
    return "#e8d166";
  } else if (value === "Late Payment") {
    return "#91f2ab";
  } else {
    return ""; // No background color for other values
  }
};

export const getStatusValue = (value: string | number | boolean | null) => {
  if (value == "1") {
    return "Success";
  } else if (value == "0") {
    return "Failure";
  } else {
    return ""; // No background color for other values
  }
};

export const convertToIndianNumberFormat = (input: number | string | boolean | null): string => {
  // Convert input to number
  const num = Number(input);

  // Check for NaN and handle empty or invalid inputs
  if (num == undefined || isNaN(num)) return "";

  // Convert to Indian number format using toLocaleString and round to 2 decimal places
  return num.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
};

const isObject = (value: unknown): value is { [key: string]: string | string[] } => {
  return typeof value === "object" && value !== null && !Array.isArray(value);
};

export const convertToErrorMessage = (obj: { [key: string]: string | string[] } | string): string => {
  let errorMessage = "";
  if (typeof obj === "string") {
    errorMessage = obj;
  } else {
    for (const field in obj) {
      const fieldValue = obj[field];

      const prefix = field === "non_field_errors" ? "" : `${field}: `;

      if (Array.isArray(fieldValue)) {
        let errMessage = "";
        if (isObject(fieldValue[0])) {
          errMessage = convertToErrorMessage(fieldValue[0] as keyof unknown);
        }
        if (errMessage != "") {
          errorMessage += prefix + errMessage;
          // errorMessage += `${field}: ${errMessage}`;
        } else {
          errorMessage += prefix + fieldValue.join("\n") + "\n";
          // errorMessage += `${field}: ${fieldValue.join("\n")}\n`;
        }
      } else if (isObject(fieldValue)) {
        for (const key in fieldValue) {
          errorMessage += fieldValue[key][0] + "\n";
        }
      } else {
        errorMessage += prefix + fieldValue + "\n";
        // errorMessage += `${field}: ${fieldValue}\n`;
      }
    }
  }

  return errorMessage;
};

export const handleDownloadPageAsPDF = async (exportContainer: any, name: string) => {
  const canvas = await html2canvas(exportContainer, {
    useCORS: true,
    allowTaint: false,
    backgroundColor: "#ffffff",
    scale: 2,
    scrollY: -window.scrollY,
    ignoreElements: el => {
      // ignore iframes or ads or dynamic content
      return el.tagName === "IFRAME";
    },
  });

  const imgData = canvas.toDataURL("image/png");
  const pdf = new jsPDF({
    orientation: "landscape",
    unit: "px",
    format: [canvas.width, canvas.height],
  });

  pdf.addImage(imgData, "PNG", 0, 0, canvas.width, canvas.height);
  pdf.save(`${name}.pdf`);
  return true;
};

export const handleDownloadPdf = async (exportContainer: HTMLElement, name: string) => {
  if (!exportContainer) return false;

  await document.fonts.ready;
  await new Promise(res => setTimeout(res, 100));

  // Store original styles
  const originalStyles: { [key: string]: any } = {};
  const elementsWithHeightRestrictions = exportContainer.querySelectorAll<HTMLElement>("*");

  elementsWithHeightRestrictions.forEach(el => {
    const computedStyle = window.getComputedStyle(el);

    const hasHeightRestriction =
      computedStyle.height.includes("vh") ||
      computedStyle.height.includes("calc") ||
      computedStyle.maxHeight.includes("vh") ||
      computedStyle.maxHeight.includes("calc") ||
      ["hidden", "auto"].includes(computedStyle.overflowY);

    if (hasHeightRestriction) {
      const id = el.getAttribute("data-temp-id") || Math.random().toString(36);
      el.setAttribute("data-temp-id", id);

      originalStyles[id] = {
        height: el.style.height,
        maxHeight: el.style.maxHeight,
        overflowY: el.style.overflowY,
      };

      el.style.height = "auto";
      el.style.maxHeight = "none";
      el.style.overflowY = "visible";
    }
  });

  await new Promise(res => setTimeout(res, 200));

  const canvas = await html2canvas(exportContainer, {
    useCORS: true,
    allowTaint: false,
    backgroundColor: "#ffffff",
    scale: 2, // higher = sharper text
    scrollY: -window.scrollY,
    ignoreElements: el => el.tagName === "IFRAME",
  });

  // Restore styles
  Object.keys(originalStyles).forEach(id => {
    const el = exportContainer.querySelector<HTMLElement>(`[data-temp-id="${id}"]`);
    if (el) {
      const styles = originalStyles[id];
      el.style.height = styles.height || "";
      el.style.maxHeight = styles.maxHeight || "";
      el.style.overflowY = styles.overflowY || "";
      el.removeAttribute("data-temp-id");
    }
  });

  const imgData = canvas.toDataURL("image/png");

  // Calculate PDF size properly
  const pdf = new jsPDF({
    orientation: canvas.width > canvas.height ? "landscape" : "portrait",
    unit: "px",
    format: [canvas.width, canvas.height],
  });

  pdf.addImage(imgData, "PNG", 0, 0, canvas.width, canvas.height);
  pdf.save(`${name}.pdf`);

  return true;
};

const removeEmptyElements = (node: HTMLElement) => {
  if (!node) return;
  const children = Array.from(node.children);
  for (const child of children) {
    const el = child as HTMLElement;

    // Skip elements that should never be treated as empty
    const tag = el.tagName.toLowerCase();
    if (["img", "table", "tr", "td", "th", "iframe", "video"].includes(tag)) {
      continue; // don't remove these, even if no text
    }

    removeEmptyElements(el);

    const isEmpty = el.innerText?.trim() === "" && !Array.from(el.children).some(c => (c as HTMLElement).innerHTML.trim() !== "");

    if (isEmpty) {
      el.remove();
    }
  }
};

// recursively reset sticky/fixed in cloned DOM
// function resetPositioning(el: HTMLElement) {
//   const nodes = el.querySelectorAll("*");
//   nodes.forEach(node => {
//     const htmlEl = node as HTMLElement;
//     const computed = window.getComputedStyle(htmlEl);
//     if (computed.position === "sticky" || computed.position === "fixed") {
//       htmlEl.style.position = "static";
//       htmlEl.style.top = "0";
//       htmlEl.style.bottom = "auto";
//     }
//   });
// }

// export const handleDownloadRemarkPDF = async (element: HTMLElement | null | undefined, filename = "report.pdf"): Promise<boolean> => {
//   if (!element) return false;

//   const cloned = element.cloneNode(true) as HTMLElement;
//   // removeEmptyElements(cloned);
//   resetPositioning(cloned);

//   if (!cloned.innerText.trim()) {
//     console.warn("No meaningful content to export.");
//     return false;
//   }

//   // Ensure full content is captured
//   cloned.style.position = "absolute";
//   cloned.style.top = "0";
//   cloned.style.left = "0";
//   cloned.style.width = `${element.scrollWidth}px`;
//   cloned.style.height = `${element.scrollHeight}px`;
//   cloned.style.overflow = "visible";
//   document.body.appendChild(cloned);

//   try {
//     const canvas = await html2canvas(cloned, {
//       scale: 2,
//       useCORS: true,
//       allowTaint: true,
//       windowWidth: element.scrollWidth,
//       windowHeight: element.scrollHeight,
//     });

//     const imgData = canvas.toDataURL("image/png");

//     // Match PDF size to canvas
//     const pdf = new jsPDF({
//       orientation: canvas.width > canvas.height ? "landscape" : "portrait",
//       unit: "px",
//       format: [canvas.width, canvas.height],
//     });

//     pdf.addImage(imgData, "PNG", 0, 0, canvas.width, canvas.height);
//     pdf.save(filename);

//     return true;
//   } catch (err) {
//     console.error("PDF download failed:", err);
//     return false;
//   } finally {
//     document.body.removeChild(cloned);
//   }
// };

// --- keep this near your other helpers ---
// Reset sticky/fixed for everything in the cloned DOM EXCEPT the header
function resetPositioningExcept(el: HTMLElement, keepSelector: string) {
  const keepNodes = new Set<HTMLElement>(Array.from(el.querySelectorAll<HTMLElement>(keepSelector)));
  const nodes = el.querySelectorAll<HTMLElement>("*");

  nodes.forEach(node => {
    // skip the header and anything inside it
    if ([...keepNodes].some(k => node === k || k.contains(node))) return;

    const computed = window.getComputedStyle(node);
    if (computed.position === "sticky" || computed.position === "fixed") {
      node.style.position = "static";
      node.style.top = "auto";
      node.style.bottom = "auto";
      node.style.left = "auto";
      node.style.right = "auto";
      node.style.transform = "none";
    }
  });
}

// --- replace your handleDownloadRemarkPDF with this ---
export const handleDownloadRemarkPDF = async (element: HTMLElement | null | undefined, filename = "report.pdf"): Promise<boolean> => {
  if (!element) return false;

  const HEADER_SELECTOR = "#sub-header"; // ensure your header has this id

  // Clone the export root
  const cloned = element.cloneNode(true) as HTMLElement;

  // Keep layout stable in the clone (don’t let fixed/sticky float into viewport),
  // but do NOT touch the header subtree (we’ll hide it before body capture).
  resetPositioningExcept(cloned, HEADER_SELECTOR);

  if (!cloned.innerText.trim()) {
    console.warn("No meaningful content to export.");
    return false;
  }

  // Get the real header (for a clean, crisp separate capture)
  const headerOriginal = element.querySelector(HEADER_SELECTOR) as HTMLElement | null;

  // Prepare cloned root for full-size capture
  cloned.style.position = "absolute";
  cloned.style.top = "0";
  cloned.style.left = "0";
  cloned.style.width = `${element.scrollWidth}px`;
  cloned.style.height = `${element.scrollHeight}px`;
  cloned.style.overflow = "visible";
  cloned.style.background = "#ffffff"; // avoid transparent PDF background
  document.body.appendChild(cloned);

  try {
    // 1) Capture header separately (from the live DOM)
    let headerCanvas: HTMLCanvasElement | null = null;
    if (headerOriginal) {
      headerCanvas = await html2canvas(headerOriginal, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff",
      });
    }

    // 2) Hide the header in the CLONED DOM so it isn't captured twice
    const clonedHeader = cloned.querySelector(HEADER_SELECTOR) as HTMLElement | null;
    if (clonedHeader) clonedHeader.style.display = "none";

    // 3) Capture the body (without the header)
    const bodyCanvas = await html2canvas(cloned, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      windowWidth: element.scrollWidth,
      windowHeight: element.scrollHeight,
      backgroundColor: "#ffffff",
    });

    // 4) Build PDF: scale header to the body width so it aligns perfectly
    let headerHeightOnPdf = 0;
    if (headerCanvas) {
      const scaleToBodyWidth = bodyCanvas.width / headerCanvas.width;
      headerHeightOnPdf = Math.round(headerCanvas.height * scaleToBodyWidth);
    }

    const pdf = new jsPDF({
      orientation: bodyCanvas.width > bodyCanvas.height ? "landscape" : "portrait",
      unit: "px",
      format: [bodyCanvas.width, bodyCanvas.height + headerHeightOnPdf],
    });

    let y = 0;

    if (headerCanvas) {
      pdf.addImage(headerCanvas.toDataURL("image/png"), "PNG", 0, 0, bodyCanvas.width, headerHeightOnPdf);
      y = headerHeightOnPdf;
    }

    pdf.addImage(bodyCanvas.toDataURL("image/png"), "PNG", 0, y, bodyCanvas.width, bodyCanvas.height);

    pdf.save(filename);
    return true;
  } catch (err) {
    console.error("PDF download failed:", err);
    return false;
  } finally {
    document.body.removeChild(cloned);
  }
};

dayjs.extend(isoWeek);
dayjs.extend(quarterOfYear);

export const formatDate = (date: Date, format = "YYYY-MM-DD") => dayjs(date).format(format);
export type Frequency = "Yearly" | "Month" | "Week" | "Quarter" | "Daily" | "dateRange";

const monthMap: Record<string, number> = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  May: 4,
  Jun: 5,
  Jul: 6,
  Aug: 7,
  Sep: 8,
  Oct: 9,
  Nov: 10,
  Dec: 11,
};


export const getFinYears = (startDateStr: string, endDateStr: string): { startYears: string[]; endYears: string[] } => {
  const start = dayjs(startDateStr);
  const end = dayjs(endDateStr);

  let fyStartYear = start.month() >= 3 ? start.year() : start.year() - 1; // FY starts in April
  const fyEndYear = end.month() >= 3 ? end.year() : end.year() - 1;

  const financialYears: string[] = [];
  const startYears: string[] = [];

  while (fyStartYear <= fyEndYear) {
    const fy = `FY ${String(fyStartYear + 1).slice(-2)}`;
    const ey = `FY ${String(fyStartYear).slice(-2)}`;
    financialYears.push(fy);
    startYears.push(ey);
    fyStartYear++;
  }

  return { startYears, endYears: financialYears };
};

function getISOWeeksForMonth(monthYear: string): string[] {
  const [monthStr, yearStr] = monthYear.split(" ");

  const month = monthMap[monthStr];
  const year = 2000 + parseInt(yearStr, 10);

  if (month === undefined || isNaN(year)) {
    throw new Error("Invalid monthYear format. Expected format: 'Jul 24'");
  }

  const start = dayjs().year(year).month(month).startOf("month");
  const end = dayjs().year(year).month(month).endOf("month");
  const targetISOYear = start.isoWeekYear();

  const weeks = new Set<string>();
  let current = start.startOf("isoWeek");

  while (current.isBefore(end) || current.isSame(end, "isoWeek")) {
    const weekStart = current.startOf("isoWeek");
    const weekEnd = current.endOf("isoWeek");

    // Skip weeks not fully within the same ISO year
    if (weekStart.isoWeekYear() !== targetISOYear || weekEnd.isoWeekYear() !== targetISOYear) {
      current = current.add(1, "week");
      continue;
    }

    weeks.add(`${weekStart.format("DD MMM")} - ${weekEnd.format("DD MMM")}`);

    current = current.add(1, "week");
  }

  return Array.from(weeks);
}

export function getAllWeeksForMonths(months: string[]): string[][] {
  return months.map(getISOWeeksForMonth);
}

export const getQuarter = (monthStr: string): string => {
  const [monthAbbr, yearSuffix] = monthStr.split(" ");
  const year = parseInt("20" + yearSuffix);
  const monthIndex = new Date(`${monthAbbr} 1, ${year}`).getMonth();

  // Financial year quarters (Indian FY: Apr-Mar)
  // Q1 = Apr-Jun (months 3-5), Q2 = Jul-Sep (months 6-8)
  // Q3 = Oct-Dec (months 9-11), Q4 = Jan-Mar (months 0-2)
  let quarter;
  if (monthIndex >= 3 && monthIndex <= 5)
    quarter = 1; // Apr-Jun = Q1
  else if (monthIndex >= 6 && monthIndex <= 8)
    quarter = 2; // Jul-Sep = Q2
  else if (monthIndex >= 9 && monthIndex <= 11)
    quarter = 3; // Oct-Dec = Q3
  else quarter = 4; // Jan-Mar = Q4

  return `Q${quarter}`;
};

export const toLabelValue = (arr: string[], sliceCount: number = 0) =>
  arr.map(item => ({
    label: sliceCount > 0 ? capitalizeText(item).slice(0, sliceCount) : capitalizeText(item),
    value: item,
  }));

export const getWeekNumber = (week: string) => parseInt(week.slice(1));

export function capitalizeFirstLetter(string: string) {
  if (typeof string !== "string" || string.length === 0) {
    return "";
  }
  return string.charAt(0).toUpperCase() + string.slice(1);
}

export function createActionName<T extends string>(actionName: T): `${string}_${T}` {
  const prefix = ACTION_TYPE_PREFIX || "SERENTICA_CMS";
  return `${prefix}_${actionName}` as `${string}_${T}`;
}

// Format Rs values: comma-separated, no decimals
export const formatIndianRupees = (value: string | number | boolean | null): string => {
  if (value === null || value === undefined || typeof value === "boolean") return "-";

  const num = Number(value);
  if (isNaN(num)) return "-";

  return num.toLocaleString("en-IN", { maximumFractionDigits: 0 });
};

// Helper function to format date in readable format
export const formatReadableDate = (dateStr: string): string => {
  if (!dateStr) return "";
  const date = dayjs(dateStr);
  return date.format("D MMMM"); // Format: "7 April"
};

export function parseAPIError(error: unknown): CustomAPIResponseError | Error {
  try {
    if (typeof error === "object" && error !== null) {
      const err = error as any;

      let data: any;

      // Explicit priority (clearer than chained OR)
      if (err.success === false) {
        data = err;
      } else if (err.response?.data) {
        data = err.response.data;
      } else if (typeof err.error === "object" && err.error !== null) {
        data = err.error;
      } else if ("message" in err || "detail" in err || "errors" in err) {
        data = err;
      }

      if (data) {
        const message =
          typeof data.message === "string"
            ? data.message
            : typeof data.detail === "string"
              ? data.detail
              : "API Error";

        const errors: string[] = Array.isArray(data.errors)
          ? data.errors
          : typeof data.detail === "string"
            ? [data.detail]
            : [];

        // Only return if meaningful
        if (message !== "API Error" || errors.length > 0) {
          return new CustomAPIResponseError(message, { errors });
        }
      }
    }

    // Standard JS Error
    if (error instanceof Error) {
      try {
        const parsed = JSON.parse(error.message);

        return new CustomAPIResponseError(
          parsed.message || "Validation Error",
          {
            errors: Array.isArray(parsed.errors) ? parsed.errors : [],
          },
        );
      } catch {
        return new Error(error.message);
      }
    }
  } catch {
    return new Error("Something went wrong");
  }

  return new Error("Something went wrong");
}

// Helper function to detect if custom date range covers a complete month
export const detectFrequencyFromDates = (startDate: string, endDate: string, periodType: string): number => {
  try {
    if (periodType !== "custom") return periodType === "month" ? 2 : periodType === "year" ? 3 : 1;

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start.getFullYear() === end.getFullYear() && start.getMonth() === end.getMonth()) {
      const monthEnd = new Date(start.getFullYear(), start.getMonth() + 1, 0);
      if (start.getDate() === 1 && end.getDate() === monthEnd.getDate()) {
        return 2;
      }
    }
    return 4;
  } catch (error) {
    return 1; // Weekly (Default for error)
  }
};

export const showErrorToast = (message: string, title = "Error") => {
  showToast("error", message, title, 5000);
};

export const showSuccessToast = (message: string, title = "Success") => {
  showToast("success", message, title, 5000);
};
