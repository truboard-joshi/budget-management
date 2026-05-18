import React, { useRef } from "react";
import { DropdownItem } from "./DropdownItem";
import MenuDropdown from "./Menu";
import { exportChartAsJPG, exportChartAsPNG } from "../../../utils";
import { EllipsisVertical } from "lucide-react";

type GraphCardProps = {
  children: React.ReactNode;
  title?: string;
  height?: string;
  width?: string;
  showMenu?: boolean;
  hasData?: boolean;
  menuOptions?: {
    opened: boolean;
    toggle: () => void;
    isJpegEnable?: boolean;
    isPngEnable?: boolean;
    handleExport?: (fn: () => void) => void;
    exportChartAsJPG?: () => void;
    exportChartAsPNG?: () => void;
    handleExportCSV?: () => void;
    openGraphModal?: () => void;
  };
};

export const GraphCard = ({ children, title, height = "335px", width = "100%", showMenu = false, menuOptions, hasData = true }: GraphCardProps) => {
  const refForExport = useRef<HTMLDivElement>(null);
  const exportTitle = typeof title === "string" && title.trim().length > 0 ? title : "chart_export";

  const handleExport = async (exportFunc: (ref: React.RefObject<HTMLDivElement>, title: string) => void) => {
    if (!refForExport.current) return;

    refForExport.current.classList.add("exporting");

    try {
      await exportFunc(refForExport, exportTitle);
    } finally {
      refForExport.current.classList.remove("exporting");
    }
  };

  return (
    <div className='bg-white shadow-md rounded-sm border p-1' style={{ height, width }}>
      {/* Header */}
      <div className='flex items-center mb-2 relative'>
        <h3 className='text-truboard-primary font-semibold text-xs 2xl:text-sm text-center flex-1'>{title}</h3>

        {showMenu && menuOptions && hasData && (
          <MenuDropdown
            name=''
            position='bottom'
            align='right'
            className='w-max rounded-none'
            openOnHover={false}
            actionIcon={<EllipsisVertical className='size-3 xl:size-4' />}>
            <div className='p-1 flex flex-col gap-1'>
              {menuOptions.isJpegEnable && <DropdownItem label='Download as Image' onClick={() => handleExport(exportChartAsJPG)} />}

              {menuOptions.isPngEnable && <DropdownItem label='Download as PNG' onClick={() => handleExport(exportChartAsPNG)} />}

              <DropdownItem label='Download as CSV' onClick={menuOptions.handleExportCSV} />

              <DropdownItem label='View Graph' onClick={menuOptions.openGraphModal} />

              <DropdownItem label='Export Data' disabled />
            </div>
          </MenuDropdown>
        )}
      </div>

      {/* EXPORT TARGET */}
      <div ref={refForExport} style={{ height: "100%" }} className='w-full'>
        {children}
      </div>
    </div>
  );
};
