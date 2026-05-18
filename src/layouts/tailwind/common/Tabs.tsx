import React, { useState } from "react";
import { cn } from "../../../utils/cn";
type Tab = {
  label: string;
  icon?: React.ReactNode;
  content: React.ReactNode;
  disabled?: boolean;
};

type TabsProps = {
  tabs: Tab[];
  defaultActiveTab?: number;
  disableAll?: boolean;
  variant?: "filled" | "default" | "outlined";
  justify?: "start" | "end" | "stretch" | "center";
  onChange?: (activeTab: number) => void;
  className?: string;
  hideSelectedTabText?: boolean;
};

const Tabs: React.FC<TabsProps> = ({
  tabs,
  defaultActiveTab = 0,
  variant = "filled",
  justify = "start",
  disableAll = false,
  onChange,
  hideSelectedTabText = false,
  className,
}) => {
  const [activeTab, setActiveTab] = useState(defaultActiveTab);

  // Variant class mapping
  const variantClasses = {
    filled:
      "bg-truboard-primary rounded-md text-white hover:bg-truboard-primary-900 focus:ring-truboard-primary-300",
    default:
      "border-b-4 border-truboard-primary text-truboard-primary hover:bg-truboard-primary-200 focus:ring-truboard-primary-300",
    outlined:
      "border-x-4 border-t-4 border-truboard-primary text-truboard-primary hover:bg-truboard-primary-200 focus:ring-truboard-primary-300",
  };

  const onTabChange = (activeTab: number) => {
    setActiveTab(activeTab);
    if (onChange) {
      onChange(activeTab);
    }
  };

  return (
    <div>
      {/* Tab Labels */}
      <div
        className={`flex flex-row flex-wrap justify-${justify} gap-[4px] p-1 mb-2 rounded-[6px] bg-[#ececec] shadow-[0_4px_4px_rgba(0,0,0,0.25)]`}
      >
        {tabs.map((tab, index) => (
          <button
            key={index}
            onClick={() => onTabChange(index)}
            className={`flex justify-center items-center flex-1 basis-0 px-2.5 py-1.5 text-sm lg:font-semibold focus:outline-none 
              ${activeTab === index
                ? `${variantClasses[variant]} shadow-sm`
                : `text-truboard-dark hover:bg-truboard-primary-100 rounded-sm border-#edeff1-500 ${variant === "outlined" ? " border-truboard-primary" : ""
                } `
              }`}
            disabled={disableAll ? disableAll : tab.disabled}
          >
            <div className="flex justify-center">
              {tab.icon && <span className="mr-2">{tab.icon}</span>}
              <span>{tab.label}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {!hideSelectedTabText && (
        <div className={cn("py-1 bg-gray-100 rounded-b-lg", className)}>
          {tabs[activeTab]?.content}
        </div>
      )}
    </div>
  );
};

export default Tabs;
