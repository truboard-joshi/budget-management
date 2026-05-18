import { IconChevronDown, IconChevronUp, IconCircleArrowRight } from "@tabler/icons-react";
import dayjs from "dayjs";
import { saveAs } from "file-saver";
import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { requestBreakdownLossContributionData } from "../../modules/dashboards/performance-new/downtime analysis/services/actions";
import { selectEqupmentLossDropdown } from "../../modules/dashboards/performance-new/downtime analysis/services/selectors";
import { PerformanceFilterValues } from "../../modules/dashboards/performance-new/services/dataType";
import { requestSummaryGenerationLossGraph } from "../../modules/dashboards/performance-new/summary/services/actions";
import { exportChartAsJPG } from "../../utils";
import { DATE_FORMAT_INTERNATIONAL } from "../../utils/constants";
import { showToast } from "../tailwind/common/Toast";
import "./graph-card.css";

type LoaderProps = {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  color?: string;
  variant?: "bars" | "oval" | "dots";
};

export interface GraphCardProps {
  title: string | JSX.Element;
  additionalTitle?: JSX.Element;
  children?: JSX.Element;
  isLoading?: boolean;
  loaderProps?: LoaderProps;
  width?: string | number;
  height?: string | number;
  icon?: string;
  iconWidth?: number;
  iconHeight?: number;
  fontSize?: string | number;
  textAlign?: "left" | "center" | "right" | "start" | "end" | "justify";
  titleColor?: string;
  cardShadow?: string | undefined;
  cardRadius?: string | number;
  cardPadding?: string | number;
  cardMargin?: string | number;
  overlay?: boolean;
  isWaterfall?: boolean;
  isArrow?: boolean;
  backgroundColor?: string;
  isDataLength?: boolean;
  isDownloadEnabled?: boolean;
  data?: Array<any>;
  name?: string;
  filterValues?: PerformanceFilterValues;
  isBreakDownLossContributionGraph?: boolean;
  isBlockwiseInverterFailure?: boolean;
  isGenLossGraph?: boolean;
  equipmentName?: string;
  toggleChecked?: boolean;
  setToggleChecked?: React.Dispatch<React.SetStateAction<boolean>>;
  onModalOpen?: (val: boolean) => void;
  setEquipmentName?: (equipmentName: string) => void;
}

// Simple Tailwind spinner
const Spinner = ({ size = "sm", color = "#001D56" }: { size?: string; color?: string }) => (
  <svg
    className={`animate-spin ${size === "xs" ? "h-3 w-3" : size === "sm" ? "h-4 w-4" : size === "md" ? "h-6 w-6" : size === "lg" ? "h-8 w-8" : "h-10 w-10"}`}
    viewBox='0 0 24 24'>
    <circle className='opacity-25' cx='12' cy='12' r='10' stroke={color} strokeWidth='4' fill='none' />
    <path className='opacity-75' fill={color} d='M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z' />
  </svg>
);

const GraphCard = (props: GraphCardProps) => {
  const {
    title,
    additionalTitle,
    isLoading,
    loaderProps = { size: "xs", color: "#001D56", variant: "oval" },
    width,
    height,
    icon,
    isArrow = false,
    iconWidth = 15,
    iconHeight = 15,
    fontSize = "md",
    textAlign = "center",
    titleColor = "#001D56",
    cardShadow = "shadow-xs",
    cardRadius = "rounded",
    cardPadding = 5,
    cardMargin = 0,
    overlay = false,
    isWaterfall = false,
    backgroundColor = "#fff",
    isDownloadEnabled = false,
    isDataLength = false,
    data,
    name,
    equipmentName,
    filterValues,
    // toggleChecked,
    isBreakDownLossContributionGraph = false,
    isBlockwiseInverterFailure = false,
    isGenLossGraph = false,
    setEquipmentName,
  } = props;
  const dispatch = useDispatch();
  const EquipmentCategorieList = useSelector(selectEqupmentLossDropdown);
  const refForExport = useRef<HTMLDivElement>(null);
  const setTitleForExport = typeof title === "string" && title?.trim().length > 0 ? title : "chart_export";

  const [openedModal, setOpenedModal] = useState<boolean>(false);
  const viewportHeight = window.innerHeight;

  const handleExport = async (exportFunc: (ref: React.RefObject<HTMLDivElement>, title: string) => void) => {
    const exportContainer = refForExport.current;
    if (exportContainer) {
      exportContainer.classList.add("exporting");

      const titleElement = document.createElement("div");
      titleElement.innerText = typeof title === "string" ? title : "Chart Export";
      titleElement.style.textAlign = "center";
      titleElement.style.fontWeight = "600";
      titleElement.style.color = "#001D56";
      titleElement.style.fontSize = "14px";
      titleElement.style.marginBottom = "5px";

      // Insert at the top of the container
      exportContainer.prepend(titleElement);

      try {
        // Perform export
        await exportFunc(refForExport, setTitleForExport);
      } finally {
        // Cleanup the injected title
        exportContainer.removeChild(titleElement);
        exportContainer.classList.remove("exporting");
      }
    }
  };

  const handleExportCSV = () => {
    if (data) {
      const keys = Object.keys(data[0]);
      const headers = keys.map(key => ({
        label: key.replace(/_/g, " ").replace(/\b\w/g, char => char.toUpperCase()),
        key: key,
      }));
      const currentDate = dayjs(new Date()).format(DATE_FORMAT_INTERNATIONAL);
      const csvRows = [headers.map(header => header.label).join(","), ...data.map(row => keys.map(key => `"${row[key] || ""}"`).join(","))];
      const csvString = csvRows.join("\n");
      const blob = new Blob([csvString], { type: "text/csv;charset=utf-8" });
      const dynamicTitle = typeof title === "string" ? title : name;
      saveAs(blob, `${dynamicTitle} ${currentDate} Trugreen.csv`);
    } else {
      showToast("error", "Invalid data! Failed to download report.");
    }
  };

  const handleLossContributionGraph = (equipment_name: string) => {
    setEquipmentName && setEquipmentName(equipment_name);
    if (!filterValues?.site) return;
    const params = {
      site_id: filterValues?.site ? filterValues?.site : (filterValues?.site_ids as string),
      start_date: filterValues.date[0],
      end_date: filterValues.date[1],
      budget_id: filterValues?.budget_id,
      equipment_type: equipment_name === "All Equipment" ? undefined : equipment_name,
    };
    isBreakDownLossContributionGraph && dispatch(requestBreakdownLossContributionData(params));
    isGenLossGraph && dispatch(requestSummaryGenerationLossGraph(params));
  };

  //   useEffect(() => {
  //     const handleResize = () => {
  //       setViewportHeight(window.innerHeight);
  //     };
  //     window.addEventListener("resize", handleResize);
  //     return () => {
  //       window.removeEventListener("resize", handleResize);
  //     };
  //   }, []);

  //   useEffect(() => {
  //     const siteIds = filterValues?.site_ids !== null ? filterValues?.site_ids : filterValues?.site;
  //     if (siteIds && (isBreakDownLossContributionGraph || isGenLossGraph)) {
  //       dispatch(requestEquipmentLossDropDown(siteIds));
  //     }
  //   }, [filterValues]);

  //   useEffect(() => {
  //     if (onModalOpen) {
  //       onModalOpen(openedModal);
  //     }
  //   }, [openedModal]);

  // Dropdown menu state for download menu
  const [downloadMenuOpen, setDownloadMenuOpen] = useState(false);
  const downloadMenuRef = useRef<HTMLDivElement>(null);
  // Dropdown menu state for equipment menu
  const [equipmentMenuOpen, setEquipmentMenuOpen] = useState(false);
  const equipmentMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (downloadMenuRef.current && !downloadMenuRef.current.contains(event.target as Node)) {
        setDownloadMenuOpen(false);
      }
      if (equipmentMenuRef.current && !equipmentMenuRef.current.contains(event.target as Node)) {
        setEquipmentMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <>
      {/* Card */}
      <div
        className={`relative bg-white ${cardShadow} ${cardRadius} p-${cardPadding} m-${cardMargin}`}
        style={{
          overflowY: isBlockwiseInverterFailure ? "scroll" : "hidden",
          width: width,
          height: height,
          backgroundColor: backgroundColor,
        }}>
        {overlay && <div className='absolute inset-0 bg-black/25 z-10' />}
        <div className='flex justify-between items-center'>
          <div className='flex items-center w-full relative' style={{ color: titleColor, fontSize: typeof fontSize === "number" ? `${fontSize}px` : fontSize }}>
            {icon && (
              <>
                <img src={icon} alt='icon' width={iconWidth} height={iconHeight} />
                &nbsp;
              </>
            )}
            {additionalTitle}&nbsp;
            <h2 className='font-bold' style={{ color: titleColor, fontSize: typeof fontSize === "number" ? `${fontSize}px` : fontSize, textAlign }}>
              {title}
            </h2>
            {isArrow && (
              <button className='absolute right-0 top-1/2 -translate-y-1/2'>
                <IconCircleArrowRight />
              </button>
            )}
            {isLoading && (
              <span className='ml-2'>
                <Spinner size={loaderProps?.size} color={loaderProps?.color} />
              </span>
            )}
          </div>
          {/* Equipment Dropdown */}
          {(isBreakDownLossContributionGraph || isGenLossGraph) && (
            <div className='relative' ref={equipmentMenuRef}>
              <button className='bg-gray-100 hover:bg-gray-200 text-xs px-2 py-1 rounded flex items-center' onClick={() => setEquipmentMenuOpen(v => !v)}>
                {equipmentName}
                {equipmentMenuOpen ? <IconChevronUp size={14} className='ml-1' /> : <IconChevronDown size={14} className='ml-1' />}
              </button>
              {equipmentMenuOpen && (
                <div className='absolute right-0 mt-2 w-40 bg-white border border-gray-200 rounded shadow-lg z-20 max-h-72 overflow-y-auto'>
                  <div className='flex flex-col p-2'>
                    <label className='flex items-center px-1 py-1 cursor-pointer'>
                      <input
                        type='radio'
                        className='mr-2 accent-blue-600'
                        checked={equipmentName === "All Equipment"}
                        onChange={() => handleLossContributionGraph("All Equipment")}
                      />
                      All Equipment
                    </label>
                    {Array.isArray(EquipmentCategorieList?.equipment_categories) &&
                      EquipmentCategorieList?.equipment_categories?.map((item: string, i: number) =>
                        item ? (
                          <label key={i} className='flex items-center px-1 py-1 cursor-pointer'>
                            <input
                              type='radio'
                              className='mr-2 accent-blue-600'
                              checked={equipmentName === item}
                              onChange={() => handleLossContributionGraph(item)}
                            />
                            {item}
                          </label>
                        ) : null,
                      )}
                  </div>
                </div>
              )}
            </div>
          )}
          {/* Download Dropdown */}
          {isDataLength && isDownloadEnabled && (
            <div className='relative' ref={downloadMenuRef}>
              <button className='p-2 rounded hover:bg-gray-100' onClick={() => setDownloadMenuOpen(v => !v)}>
                <svg
                  xmlns='http://www.w3.org/2000/svg'
                  width='14'
                  height='14'
                  viewBox='0 0 22 22'
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='2'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  className='icon icon-tabler icons-tabler-outline icon-tabler-dots-vertical'>
                  <path stroke='none' d='M0 0h20v20H0z' fill='none' />
                  <path d='M12 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0' />
                  <path d='M12 19m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0' />
                  <path d='M12 5m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0' />
                </svg>
              </button>
              {downloadMenuOpen && (
                <div className='absolute right-0 mt-2 w-44 bg-white border border-gray-200 rounded shadow-lg z-20'>
                  <div className='flex flex-col p-2'>
                    {isDownloadEnabled && (
                      <button
                        className='text-xs text-left px-2 py-1 hover:bg-gray-100 rounded'
                        onClick={() => {
                          handleExport(exportChartAsJPG);
                          setDownloadMenuOpen(false);
                        }}>
                        Download as Image
                      </button>
                    )}
                    <button
                      className='text-xs text-left px-2 py-1 hover:bg-gray-100 rounded'
                      onClick={() => {
                        handleExportCSV();
                        setDownloadMenuOpen(false);
                      }}>
                      Download as CSV
                    </button>
                    <button className='text-xs text-left px-2 py-1 hover:bg-gray-100 rounded' onClick={() => setOpenedModal(true)}>
                      View Graph
                    </button>
                    <button className='text-xs text-left px-2 py-1 text-gray-400 cursor-not-allowed rounded' disabled>
                      Export Data
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        {/* Chart Content */}
        <div
          className='drag__cell'
          style={{
            height: height?.toString().includes("px") ? `calc(${height} - ${isWaterfall ? "60px" : "0px"})` : typeof height == "number" ? height : "inherit",
          }}
          ref={refForExport}>
          {props.children}
        </div>
      </div>

      {/* Modal */}
      {openedModal && (
        <div className='fixed inset-0 z-50 flex items-center justify-center'>
          <div className='fixed inset-0 bg-black bg-opacity-40' onClick={() => setOpenedModal(false)} />
          <div
            className='bg-white rounded-lg shadow-lg relative w-[calc(100%-40px)] max-w-none h-[92vh] max-h-none p-6 flex flex-col'
            style={{ top: "4vh", left: 20, right: 20, position: "absolute" }}>
            <div className='flex justify-between items-center mb-4'>
              <h2 className='font-bold' style={{ color: titleColor, fontSize: typeof fontSize === "number" ? `${fontSize}px` : fontSize, textAlign }}>
                {title}
              </h2>
              <button className='text-gray-500 hover:text-gray-700 text-xl font-bold ml-4' onClick={() => setOpenedModal(false)}>
                ×
              </button>
            </div>
            <div style={{ height: viewportHeight - 100, overflowY: "auto" }} ref={refForExport}>
              {props.children}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
export default GraphCard;
