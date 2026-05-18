import dayjs from "dayjs";
import isSameOrAfter from "dayjs/plugin/isSameOrAfter";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import LocalizedFormat from "dayjs/plugin/localizedFormat";
import relativeTime from "dayjs/plugin/relativeTime";
import utc from "dayjs/plugin/utc";
import minMax from "dayjs/plugin/minMax";

export enum FilterDurations {
  Yearly = "Yearly",
  Quarter = "Quarter",
  Month = "Month",
  Week = "Week",
  Daily = "Daily",
  dateRange = "dateRange",
}

export const prefix = "unified";
export const nodeEnv = import.meta.env.TB_NODE_ENV;
export const showLabelCount = import.meta.env.TB_SHOW_LABEL_COUNT;
export const formulaPageURL = import.meta.env.TB_REPORT_LOGS_PAGE_URL || "/dboard/formula-page";
export const ACTION_TYPE_PREFIX = import.meta.env.TB_ACTION_TYPE_PREFIX || "UNIFIED_CMS";
export const API_ENDPOINT_URL = import.meta.env.TB_API_ENDPOINT;

export const storageKeys = {
  root: import.meta.env.TB_ROOT_KEY,
  settings: import.meta.env.TB_SETTINGS_KEY,
  dashboard: import.meta.env.TB_DASHBOARD_KEY,
  commercial: import.meta.env.TB_COMMERCIAL_KEY,
};
export const geoMapApi = import.meta.env.TB_GOOGLE_MAPS_KEY;
export const geoMapId = import.meta.env.TB_GOOGLE_MAP_ID;
export const secureKeys = {
  root: import.meta.env.TB_ROOT_SECURE_KEY,
  settings: import.meta.env.TB_SETTINGS_SECURE_KEY,
  dashboard: import.meta.env.TB_DASHBOARD_SECURE_KEY,
  commercial: import.meta.env.TB_COMMERCIAL_SECURE_KEY,
};

dayjs.extend(LocalizedFormat);
dayjs.extend(relativeTime);
dayjs.extend(utc);
dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);
dayjs.extend(minMax);

export const DATE_TIME_FORMAT = "lll";
export const DATE_FORMAT = "DD MMM YYYY";
export const DATE_FORMAT_SMALL = "dd MMM yyyy";
export const SMALL_DATE_FORMAT = "DD-MMM-YY";
export const DATE_FORMAT_INTERNATIONAL = "YYYY-MM-DD";
export const DATE_TIME_FORMAT_WITH_SECONDS = "YYYY-MM-DDThh:mm:ssZ";
export const INDIAN_DATE_TIME_FORMAT_WITH_SECONDS = "DD-MM-YYYY HH:mm:ss";
export const DATE_TIME_FORMAT_WITH_MINUTES = "DD MMM YYYY hh:mm A";
export const TIME_FORMAT = "HH:mm";
export const TIME_FORMAT_2 = "hh:mm A";

export const mime_types = {
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  pdf: "application/pdf",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  svg: "image/svg+xml",
  png: "image/png",
  jpeg: "image/jpeg",
  autocad: ".dwg",
  csv: "text/csv",
};

export const ALL_VALUE = "all";
export const BAR_SIZE = 20;
export const BAR_SIZE_SMALL = 5;
export const GRAPH_MARGIN = { top: 15, right: 5, left: 5, bottom: 10 };
export const WATERFALL_GRAPH_MARGIN = { top: 15, right: 5, left: 5, bottom: 10 };
export const AXIS_TICK_FONTSIZE = { fontSize: 10 };
export const AXIS_LABEL_FONTSIZE = 10;
export const LEGEND_FONTSIZE = 10;
export const LEGEND_ICONSIZE = 10;
export const Y_AXIS_SM = 30;
export const Y_AXIS_MD = 40;
export const Y_AXIS_LG = 50;
export const Y_AXIS_XLG = 60;
export const Y_AXIS_XXLG = 70;
export const Y_BRUSH_WIDTH = 16;
export const Y_BRUSH_HANDLE_HEIGHT = 6;
export const BAR_GRAPH = ["#198cfb", "#4C3BCF", "#2E236C", "#1e43d5", "#040d16", "#4898af", "#5037a9", "#d5b4fa", "#3045ff", "#89c7fa", "#52affa", "#239bfc"];
export const LINE_GRAPH = ["#ff7d29", "#8884d8", "#82ca9d", "#387908", "#ff0000", "#00ff00", "#0000ff", "#ff00ff", "#00ffff", "#4898af"];
export const GENERATION_BRIDGE_GRAPH = ["#008000", "#ED1C24", "#858585"];
export const GENERATION_LOSS_GRAPH = [
  "#e6194B",
  "#4363d8",
  "#f58231",
  "#42d4f4",
  "#f032e6",
  "#469990",
  "#800000",
  "#000075",
  "#bba7a8",
  "#040d16",
  "#4898af",
  "#5037a9",
  "#951e4c",
  "#4e6161",
  "#1a2a3c",
  "#3b2664",
  "#5a1f32",
  "#213225",
];
export const UNIQ_COLORS = [
  "#ff7d29", // orange
  "#8884d8", // purple
  "#82ca9d", // green
  "#387908", // dark green

  "#ff0000", // red
  "#00bcd4", // cyan
  "#0000ff", // blue
  "#ff00ff", // magenta
  "#00ffff", // aqua
  "#4898af", // teal-blue

  "#e91e63", // pink
  "#9c27b0", // violet
  "#673ab7", // deep purple
  "#3f51b5", // indigo
  "#2196f3", // light blue
  "#03a9f4", // sky blue
  "#009688", // teal
  "#4caf50", // lime green
  "#8bc34a", // light green
  "#cddc39", // yellow green

  "#ffeb3b", // yellow
  "#ffc107", // amber
  "#ff9800", // orange
  "#ff5722", // deep orange
  "#795548", // brown
  "#607d8b", // blue gray
  "#1abc9c", // turquoise
  "#2ecc71", // emerald
  "#f39c12", // sunflower
  "#d35400", // pumpkin
];

// Tooltip [Recharts]
export const contentStyle = { padding: ".125rem", opacity: 0.9 };
export const labelStyle = { fontSize: ".625rem", padding: 0, fontWeight: "bold" };
export const itemStyle = { fontSize: ".55rem", padding: 0, fontWeight: "bold" };

// Pie Graphs
export const PIE_INNER_RADIUS = 35;
export const PIE_OUTER_RADIUS = 70;
export const PIE_DEFAULT_COLOR = "#8884d8";
export const PIE_COLORS = ["#007bff", "#001f97", "#f57c00", "#800080", "#d400d4", "#8B0000", "#006400", "#8B4513", "#4B0082", "#003f5c"];
export const PIE_DX = "50%";
export const PIE_DY = "50%";

export const REMARKS_MAX_LENGTH = import.meta.env.TB_REMARKS_MAX_LENGTH || 1000;

// operation filter options
export const frequencies = [
  { value: FilterDurations?.Yearly, label: "Yearly" },
  { value: FilterDurations?.Quarter, label: "Quarterly" },
  { value: FilterDurations?.Month, label: "Monthly" },
  { value: FilterDurations?.Week, label: "Weekly" },
  { value: FilterDurations?.Daily, label: "Daily" },
  { value: FilterDurations?.dateRange, label: "Date Range" },
];
