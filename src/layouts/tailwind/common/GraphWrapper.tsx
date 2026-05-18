import clsx from "clsx";
import dayjs from "dayjs";
import { saveAs } from "file-saver";
import { EllipsisVertical, Loader } from "lucide-react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  requestBreakdownLossContributionData,
  requestEquipmentLossDropDown,
} from "../../../modules/dashboards/performance-v2/downtime analysis/services/actions";
import { selectEqupmentLossDropdown } from "../../../modules/dashboards/performance-v2/downtime analysis/services/selectors";
import { requestSummaryGenerationLossGraph } from "../../../modules/dashboards/performance-v2/summary/services/actions";
import { PerformanceFilterValues } from "../../../modules/dashboards/performance-v2/services/dataType";
import { exportChartAsJPG } from "../../../utils";
import { cn } from "../../../utils/cn";
import { DATE_FORMAT_INTERNATIONAL } from "../../../utils/constants";
import { DropdownItem } from "./DropdownItem";
import MenuDropdown from "./Menu";
import Modal from "./Modals";
import { RadioGroup, RadioItem } from "./RadioGroup";
import { showToast } from "./Toast";
import EquipmentFilterDropdown from "./EquipmentFilterDropdown";
import LossFilterDropdown from "./LossFilterDropdown";
import Button from "./Button";
import LegendDrawer, { type LegendEntry } from "./LegendDrawer";

interface ToggleButtonProps {
  isLoading?: boolean;
  toggleChecked?: boolean;
  setToggleChecked?: React.Dispatch<React.SetStateAction<boolean>>;
}

const ToggleButton = ({ isLoading, toggleChecked, setToggleChecked }: ToggleButtonProps) => {
  if (!setToggleChecked || isLoading) return null;
  return (
    <div className='flex items-center gap-2'>
      <label className='relative inline-flex items-center w-[35px] h-[16px] cursor-pointer'>
        <input type='checkbox' className='sr-only peer' checked={toggleChecked} onChange={e => setToggleChecked(e.target.checked)} />
        <div className={clsx("w-full h-full rounded-full transition-colors duration-300", toggleChecked ? "bg-[#001D56]" : "bg-gray-300")} />
        <span className='absolute left-4 text-[6px] font-bold top-1/2 -translate-y-1/2 peer-checked:opacity-0 peer-checked:invisible opacity-100 visible transition-all duration-200'>
          GWh
        </span>
        <span className='absolute right-4 text-[6px] font-bold text-white top-1/2 -translate-y-1/2 opacity-0 invisible peer-checked:opacity-100 peer-checked:visible transition-all duration-200'>
          MWh
        </span>
        <div className='absolute top-[2px] left-[2px] h-3 w-3 bg-white rounded-full shadow transition-transform duration-300 peer-checked:translate-x-[20px]' />
      </label>
      <span className='text-xs font-normal text-[#000]'>Change GWh/MWh</span>
    </div>
  );
};

export interface GraphSwitcherConfig {
  options: { value: string; label: string }[];
  selected: string;
  onChange: (value: string) => void;
}

export interface LegendsAsDrawer {
  isOpen: boolean;
  onApply: (newState: Record<string, boolean>) => void;
  onClose: () => void;
  entries: LegendEntry[];
  legendState: Record<string, boolean>;
  triggerElementRef?: React.RefObject<HTMLElement>;
  title?: string;
  placeHolder?: string;
  showColorBox?: boolean;
}

export interface GraphWrapperProps {
  title: string | JSX.Element;
  additionalTitle?: JSX.Element;
  children?: JSX.Element;
  isLoading?: boolean;
  loaderProps?: { size?: string | number; color?: string };
  width?: string | number;
  height?: string | number;
  icon?: string;
  iconWidth?: number;
  iconHeight?: number;
  fontSize?: string | number;
  textAlign?: "left" | "center" | "right" | "start" | "end" | "justify";
  modalTitleCenter?: boolean;
  titleColor?: string;
  cardShadow?: "xs" | "sm" | "md" | "lg" | "xl" | string;
  cardRadius?: string | number;
  cardPadding?: string | number;
  cardMargin?: string | number;
  overlay?: boolean;
  isWaterfall?: boolean;
  isArrow?: boolean;
  backgroundColor?: string;
  isDataLength?: boolean;
  isDownloadEnabled?: boolean;
  viewGraph?: boolean;
  data?: Array<any>;
  name?: string;
  exportTitle?: string;
  filterValues?: PerformanceFilterValues;
  graphSwitcher?: GraphSwitcherConfig;
  isBreakDownLossContributionGraph?: boolean;
  isBlockwiseInverterFailure?: boolean;
  isGenLossGraph?: boolean;
  equipmentName?: string;
  toggleChecked?: boolean;
  showEyeIcon?: boolean;
  tenant_id?: string;
  legendsAsDrawer?: LegendsAsDrawer;
  setToggleChecked?: React.Dispatch<React.SetStateAction<boolean>>;
  onModalOpen?: (val: boolean) => void;
  setEquipmentName?: (equipmentName: string) => void;
  onEyeIconClick?: () => void;
  handleExportCSV?: () => void;
  isLossFilter?: boolean;
  lossKeys?: string[];
  selectedLossKeys?: string[];
  onApplyLossFilter?: (keys: string[]) => void;
  onResetLegend?: () => void;
}

const GraphWrapper = (props: GraphWrapperProps) => {
  const {
    title,
    additionalTitle,
    isLoading,
    loaderProps = { size: 20, color: "#001D56" },
    height,
    width = "100%",
    icon,
    iconWidth = 15,
    iconHeight = 15,
    fontSize,
    textAlign = "center",
    modalTitleCenter = false,
    titleColor = "#001D56",
    isWaterfall = false,
    isDownloadEnabled = false,
    isDataLength = false,
    cardShadow = "sm",
    data,
    name,
    equipmentName,
    graphSwitcher,
    filterValues,
    toggleChecked,
    isBreakDownLossContributionGraph = false,
    tenant_id,
    isBlockwiseInverterFailure = false,
    isGenLossGraph = false,
    showEyeIcon = false,
    viewGraph = true,
    exportTitle,
    setToggleChecked,
    onModalOpen,
    setEquipmentName,
    onEyeIconClick,
    handleExportCSV: customHandleExportCSV,
    isLossFilter,
    lossKeys,
    selectedLossKeys,
    onApplyLossFilter,
    onResetLegend,
    legendsAsDrawer,
  } = props;

  const dispatch = useDispatch();
  const refForExport = useRef<HTMLDivElement>(null);
  const setTitleForExport = typeof title === "string" && title.trim().length > 0 ? title : "chart_export";

  const EquipmentCategorieList = useSelector(selectEqupmentLossDropdown);

  const [viewportHeight, setViewportHeight] = useState<number>(window.innerHeight);
  const [selectedEquipments, setSelectedEquipments] = useState<string[]>([]);
  const [modalOpened, setModalOpened] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const allEquipments = EquipmentCategorieList?.equipment_categories ?? [];
  // const isAllSelected = selectedEquipments.length === allEquipments.length;

  useEffect(() => {
    if (EquipmentCategorieList?.equipment_categories?.length) {
      setSelectedEquipments(EquipmentCategorieList.equipment_categories);
    }
  }, [EquipmentCategorieList]);

  const openModal = useCallback(() => setModalOpened(true), []);
  const closeModal = useCallback(() => setModalOpened(false), []);

  useEffect(() => {
    onModalOpen?.(modalOpened);
  }, [modalOpened, onModalOpen]);

  // Equipment filter
  const handleSelectAll = useCallback(() => {
    setSelectedEquipments(prev => (prev.length === allEquipments.length ? [] : allEquipments));
  }, [allEquipments]);

  const handleSelectItem = useCallback((item: string) => {
    setSelectedEquipments(prev => (prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]));
  }, []);

  const handleReset = useCallback(() => setSelectedEquipments(allEquipments), [allEquipments]);

  // Loss contribution dispatch
  const handleLossContributionGraph = useCallback(
    (equipment_name: string | string[]) => {
      if (setEquipmentName) {
        setEquipmentName(
          Array.isArray(equipment_name)
            ? equipment_name.length === allEquipments.length
              ? "All Equipment"
              : `${equipment_name.length} Selected`
            : equipment_name,
        );
      }

      const siteId = filterValues?.site_ids ?? filterValues?.site;
      if (!siteId) return;

      const equipment_type = Array.isArray(equipment_name)
        ? equipment_name.length === 0 || equipment_name.length === allEquipments.length
          ? undefined
          : equipment_name.join(",")
        : equipment_name;

      const base = {
        site_id: siteId,
        start_date: filterValues!.date[0],
        end_date: filterValues!.date[1],
        budget_id: filterValues?.budget_id,
        equipment_type,
        tenant_id: tenant_id ?? "",
      };

      if (isBreakDownLossContributionGraph) dispatch(requestBreakdownLossContributionData(base));
      if (isGenLossGraph) dispatch(requestSummaryGenerationLossGraph({ ...base, date_ranges: filterValues?.date_ranges }));
    },
    [allEquipments.length, dispatch, filterValues, isBreakDownLossContributionGraph, isGenLossGraph, setEquipmentName],
  );

  const handleApply = useCallback(() => handleLossContributionGraph(selectedEquipments), [handleLossContributionGraph, selectedEquipments]);

  // Export helpers
  const handleExport = useCallback(async () => {
    const exportContainer = refForExport.current;
    if (!exportContainer) return;

    setIsExporting(true);
    await new Promise(resolve => setTimeout(resolve, 0));

    const { width: originalWidth, height: originalHeight } = exportContainer.getBoundingClientRect();
    const exportWidth = 4096;
    const scale = exportWidth / originalWidth;
    const exportHeight = 2196; // originalHeight * scale;

    const clone = exportContainer.cloneNode(true) as HTMLDivElement;
    const offscreen = document.createElement("div");
    Object.assign(offscreen.style, {
      position: "fixed",
      top: "0px",
      left: "-999999px",
      width: `${exportWidth}px`,
      height: `${exportHeight}px`,
      zIndex: "-9999",
      pointerEvents: "none",
      overflow: "visible",
      background: "#ffffff",
    });

    Object.assign(clone.style, {
      width: `${originalWidth}px`,
      height: `${originalHeight}px`,
      transformOrigin: "top left",
      transform: `scale(${scale})`,
      position: "absolute",
      left: "0px",
      top: "0px",
    });

    const titleElement = document.createElement("div");
    titleElement.innerText = typeof title === "string" ? title : "Chart Export";
    Object.assign(titleElement.style, {
      textAlign: "center",
      fontWeight: "400",
      color: "#001D56",
      fontSize: "10px",
      marginBottom: "4px",
    });
    clone.prepend(titleElement);

    const svgElements = clone.querySelectorAll<SVGSVGElement>("svg");
    svgElements.forEach(svg => {
      svg.style.overflow = "visible";
      svg.setAttribute("overflow", "visible");
      svg.querySelectorAll<SVGPathElement>(".recharts-rectangle").forEach(path => {
        path.style.opacity = "0.8";
        path.style.stroke = "none";
        const d = path.getAttribute("d");
        if (d) {
          // Path format: M x,y h width v height h -width Z
          const modified = d.replace(/M\s+([\d.]+),([\d.]+)\s+h\s+([\d.]+)\s+v\s+(-?[\d.]+)\s+h\s+(-?[\d.]+)/, (_, x, y, w, v) => {
            const origW = parseFloat(w);
            const newW = origW * 0.5; // Reduce width by 50%
            const offset = (origW - newW) / 2;
            const newX = parseFloat(x) + offset;
            return `M ${newX},${y} h ${newW} v ${v} h -${newW}`;
          });
          path.setAttribute("d", modified);
        }
      });
      // Reduce line stroke width
      svg.querySelectorAll<SVGPathElement>(".recharts-curve").forEach(path => {
        path.setAttribute("stroke-width", "1");
        path.style.strokeWidth = "1px";
      });

      // Reduce all text font sizes to smallest (excluding labellist text)
      svg.querySelectorAll<SVGTextElement>("text").forEach(text => {
        // Check if this text is inside a labellist
        const isInLabelList = text.closest("g.recharts-label-list");
        if (!isInLabelList) {
          text.setAttribute("font-size", "4");
          text.style.fontSize = "4px";
        }
      });

      // Reduce line chart dots/circles size
      svg.querySelectorAll<SVGCircleElement>(".recharts-dot").forEach(circle => {
        const currentRadius = parseFloat(circle.getAttribute("r") || "4");
        const newRadius = Math.max(1, currentRadius * 0.3); // Reduce to 40% of original size, minimum 1px
        circle.setAttribute("r", newRadius.toString());
      });

      // Hide CartesianGrid in exported image
      svg.querySelectorAll<SVGGElement>(".recharts-cartesian-grid").forEach(grid => {
        grid.style.display = "none";
      });

      // Remove backgrounds from label lists and decrease font size
      const labelLists = svg.querySelectorAll<SVGGElement>("g.recharts-label-list");
      labelLists.forEach(labelGroup => {
        const labelGroups = labelGroup.querySelectorAll<SVGGElement>("g");
        labelGroups.forEach(group => {
          // Remove background from label rectangles
          const rects = group.querySelectorAll<SVGRectElement>("rect");
          rects.forEach(rect => {
            rect.style.fill = "none";
            rect.setAttribute("fill", "none");
          });

          // Decrease font size of label text
          const texts = group.querySelectorAll<SVGTextElement>("text");
          texts.forEach(text => {
            text.setAttribute("font-size", "4");
            text.style.fontSize = "4px";
          });
        });
      });
    });

    offscreen.appendChild(clone);
    document.body.appendChild(offscreen);

    await new Promise(resolve => setTimeout(resolve, 100));

    try {
      const cloneRef = { current: clone };
      await exportChartAsJPG(cloneRef, setTitleForExport);
    } finally {
      document.body.removeChild(offscreen);
      setIsExporting(false);
    }
  }, [title, setTitleForExport]);

  const handleExportCSV = useCallback(() => {
    if (!data?.length) {
      showToast("error", "Invalid data! Failed to download report.");
      return;
    }

    const isKeyValueFormat = Array.isArray(data[0]) && data[0].length === 2;
    let csvRows: string[];

    if (isKeyValueFormat) {
      csvRows = ["Key,Value", ...data.map(([key, value]: [string, unknown]) => `"${key}","${value ?? ""}"`)];
    } else {
      const keys = Object.keys(data[0]);
      const formatHeader = (key: string) =>
        key
          .replace(/_/g, " ")
          .toLowerCase()
          .replace(/\b\w/g, c => c.toUpperCase());

      csvRows = [keys.map(formatHeader).join(","), ...data.map(row => keys.map(key => `"${row[key] ?? ""}"`).join(","))];
    }

    const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8" });
    const dynamicTitle = typeof title === "string" ? title : (name ?? exportTitle);
    saveAs(blob, `${dynamicTitle}-${dayjs().format(DATE_FORMAT_INTERNATIONAL)}-Trugreen.csv`);
  }, [data, title, name, exportTitle]);

  // Resize listener
  useEffect(() => {
    const handleResize = () => setViewportHeight(window.innerHeight);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []); // No deps needed — setViewportHeight is stable

  // Equipment dropdown
  useEffect(() => {
    const siteIds = filterValues?.site_ids ?? filterValues?.site;
    if (siteIds && tenant_id && (isBreakDownLossContributionGraph || isGenLossGraph)) {
      dispatch(requestEquipmentLossDropDown(siteIds, tenant_id, filterValues!.date[0], filterValues!.date[1]));
    }
  }, [filterValues, tenant_id, isBreakDownLossContributionGraph, isGenLossGraph, dispatch]);

  const bodyHeight = typeof height === "number" ? height : height?.toString().includes("px") ? `calc(${height} - ${isWaterfall ? "60px" : "0px"})` : "inherit";

  return (
    <>
      <div
        className={cn(
          "relative bg-white shadow-md rounded-sm border p-1",
          isBlockwiseInverterFailure ? "overflow-y-auto overflow-x-auto" : undefined,
          cardShadow === "0" && "border-0 shadow-none",
          typeof height === "string" && !height.includes("rem") && !height.includes("px") ? height : "h-80 xl:h-72",
          typeof width === "string" && !width.includes("rem") && !width.includes("px") && !width.includes("%") ? width : "w-full",
        )}
        style={{
          ...(typeof height === "string" && (height.includes("rem") || height.includes("px"))
            ? { height }
            : typeof height === "number"
              ? { height: `${height}px` }
              : {}),
          ...(typeof width === "string" && (width.includes("rem") || width.includes("px") || width.includes("%"))
            ? { width }
            : typeof width === "number"
              ? { width: `${width}px` }
              : {}),
        }}>
        <div className='flex justify-between items-center'>
          <div
            className='font-bold flex items-center gap-2'
            style={{ display: "flex", justifyContent: textAlign, alignItems: textAlign, textAlign, fontSize, color: titleColor, width: "100%" }}>
            {icon && <img src={icon} alt='icon' width={iconWidth} height={iconHeight} />}
            <span className='flex items-center gap-1'>
              {additionalTitle}
              <span className={cn(`text-xs 2xl:${fontSize ? fontSize : "text-sm"}`)}>{title}</span>
              {showEyeIcon && (
                <button onClick={onEyeIconClick} className='ml-1 p-1 hover:bg-gray-100 rounded-fu' title='View Details'>
                  <svg className='w-4 h-4 text-gray-500 hover:text-blue-600' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                    <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z' />
                  </svg>
                </button>
              )}
            </span>
            {isLoading && <Loader size={loaderProps.size} color={loaderProps.color} className='animate-spin' />}
          </div>

          {graphSwitcher && graphSwitcher.options.length >= 1 && (
            <MenuDropdown
              name={graphSwitcher.options.find(o => o.value === graphSwitcher.selected)?.label || ""}
              openOnHover={false}
              position='bottom'
              align='right'
              size='xs'
              variant='filled'
              color='secondary'
              className='max-h-72 w-32 overflow-y-auto shadow-md border border-gray-200 rounded-md'>
              <div className='p-1 space-y-1'>
                <RadioGroup>
                  {graphSwitcher.options.map(option => (
                    <RadioItem
                      key={option.value}
                      value={option.value}
                      label={option.label}
                      className='bg-white hover:bg-gray-400 hover:text-white rounded'
                      checkedColor='gray'
                      checked={graphSwitcher.selected === option.value}
                      onChange={() => graphSwitcher.onChange(option.value)}
                    />
                  ))}
                </RadioGroup>
              </div>
            </MenuDropdown>
          )}

          {(isBreakDownLossContributionGraph || isGenLossGraph) && (
            <MenuDropdown
              name={equipmentName ?? ""}
              openOnHover={false}
              position='bottom'
              align='right'
              size='xs'
              variant='filled'
              color='secondary'
              className='max-h-72 w-40 overflow-y-auto shadow-md border border-gray-200 rounded-md'>
              <EquipmentFilterDropdown
                allEquipments={allEquipments}
                selectedEquipments={selectedEquipments}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                onSelectAll={handleSelectAll}
                onSelectItem={handleSelectItem}
                onReset={handleReset}
                onApply={handleApply}
              />
            </MenuDropdown>
          )}

          {isLossFilter && lossKeys && selectedLossKeys && onApplyLossFilter && (
            <LossFilterDropdown lossKeys={lossKeys} selectedKeys={selectedLossKeys} onApply={onApplyLossFilter} />
          )}

          {onResetLegend && isDataLength && (
            <Button size='xxs' onClick={onResetLegend} className='px-4 py-1 mr-1 text-white text-xs bg-truboard-primary hover:bg-truboard-primary-800 rounded'>
              Reset
            </Button>
          )}

          {isDataLength && isDownloadEnabled && (
            <MenuDropdown
              name=''
              position='bottom'
              align='right'
              className='w-max rounded-none'
              actionIcon={<EllipsisVertical size={12} />}
              openOnHover={false}>
              <div className='flex p-1 items-start flex-col gap-1'>
                {isDownloadEnabled && (
                  <DropdownItem
                    label={
                      isExporting ? (
                        <div className='flex items-center gap-1'>
                          <Loader size={12} className='animate-spin' />
                          <span>Downloading...</span>
                        </div>
                      ) : (
                        "Download as Image"
                      )
                    }
                    onClick={() => {
                      if (!isExporting) handleExport();
                    }}
                  />
                )}
                <DropdownItem label='Download as CSV' onClick={handleExportCSV} />
                {viewGraph && <DropdownItem label='View Graph' onClick={openModal} />}
                {customHandleExportCSV && <DropdownItem label='Download Raw Data' onClick={customHandleExportCSV} />}
                <DropdownItem label='Export Data' disabled />
              </div>
            </MenuDropdown>
          )}
        </div>

        <div className='drag__cell' style={{ height: bodyHeight }} ref={refForExport}>
          {props.children}
        </div>

        {/* Legend Drawer - positioned absolutely beside GraphWrapper */}
        {legendsAsDrawer && !modalOpened && (
          <LegendDrawer
            isOpen={legendsAsDrawer.isOpen}
            onClose={legendsAsDrawer.onClose}
            onApply={legendsAsDrawer.onApply}
            entries={legendsAsDrawer.entries}
            legendState={legendsAsDrawer.legendState}
            triggerElementRef={legendsAsDrawer.triggerElementRef}
            height={height}
            title={legendsAsDrawer.title}
            placeHolder={legendsAsDrawer.placeHolder}
            showColorBox={legendsAsDrawer.showColorBox}
          />
        )}
      </div>

      <Modal
        isOpen={modalOpened}
        onClose={() => {
          setToggleChecked?.(false);
          closeModal();
        }}
        title={
          <div className='flex justify-between items-center pr-8'>
            {/* LEFT SIDE */}
            <div className={cn("flex items-center gap-1", modalTitleCenter ? "justify-center" : "justify-start")}>
              {icon && <img src={icon} alt='icon' width={iconWidth} height={iconHeight} />}
              <span>{title}</span>
              <ToggleButton isLoading={isLoading} toggleChecked={toggleChecked} setToggleChecked={setToggleChecked} />
            </div>

            {/* RIGHT SIDE  */}
            {isLossFilter && lossKeys && selectedLossKeys && onApplyLossFilter && (
              <LossFilterDropdown lossKeys={lossKeys} selectedKeys={selectedLossKeys} onApply={onApplyLossFilter} />
            )}
          </div>
        }
        size='full'
        className='w-screen rounded'
        style={{ maxHeight: "calc(100% - 1rem)" }}
        centered
        titleClass='text-sm font-semibold text-[#001D56]'
        overlayBlur>
        <div className='cmsd'>
          <div className='flex justify-center items-center' style={{ height: viewportHeight - 160 }}>
            {props.children}
          </div>
        </div>
      </Modal>
    </>
  );
};

export default GraphWrapper;
