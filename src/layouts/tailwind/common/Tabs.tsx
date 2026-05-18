import React, { useState } from "react";
import { cn } from "../../../utils/cn";

type Tab = {
  label: string;
  icon?: React.ReactNode;
  content: React.ReactNode;
  disabled?: boolean;
  subMenuProps?: {
    items: { label: string; value: string }[];
    onItemSelect: (value: string) => void;
  };
};

type TabsProps = {
  tabs: Tab[];
  defaultActiveTab?: number;
  activeTab?: number; // Added for controlled usage
  disableAll?: boolean;
  variant?: "filled" | "default" | "outlined";
  justify?: "start" | "end" | "stretch" | "center";
  onChange?: (activeTab: number) => void;
  className?: string;
  leftScrollButton?: React.ReactNode;
  rightScrollButton?: React.ReactNode;
  labelClassName?: string;
  scrollContainerRef?: React.RefObject<HTMLDivElement>;
  sticky?: boolean; // New prop to enable sticky tabs
};

const Tabs: React.FC<TabsProps> = ({
  tabs,
  defaultActiveTab = 0,
  activeTab, // Added
  variant = "filled",
  justify = "start",
  disableAll = false,
  onChange,
  className,
  leftScrollButton,
  rightScrollButton,
  labelClassName,
  scrollContainerRef,
  sticky = true,
}) => {
  // Controlled + uncontrolled management
  const [internalActiveTab, setInternalActiveTab] = useState(defaultActiveTab);
  const isControlled = activeTab !== undefined;
  const currentActiveTab = isControlled ? activeTab : internalActiveTab;

  const variantClasses = {
    filled: "bg-truboard-primary text-white rounded hover:bg-truboard-primary focus:ring-truboard-primary-300",
    default: "border-b-4 border-truboard-primary text-truboard-primary hover:bg-truboard-primary-200 focus:ring-truboard-primary-300",
    outlined: "border border-truboard-primary text-truboard-primary hover:bg-truboard-primary-200 focus:ring-truboard-primary-300",
  };

  const onTabChange = (index: number) => {
    if (!tabs[index].disabled && !disableAll) {
      if (!isControlled) {
        setInternalActiveTab(index);
      }
      onChange?.(index);
    }
  };

  return (
    <div className='overflow-y-auto overflow-x-hidden' style={sticky ? { maxHeight: "calc(100vh - 3.25rem)" } : {}}>
      {/* Tab Labels */}
      <div
        className={cn(
          `flex flex-row flex-wrap justify-${justify} gap-1 p-1 mb-2 rounded-md bg-truboard-accent shadow-md shadow-gray-400 `,
          sticky && "sticky top-0",
        )}
        style={sticky ? { zIndex: 45 } : {}}>
        {leftScrollButton && <div className=''>{leftScrollButton}</div>}
        <div ref={scrollContainerRef} className='flex gap-1 overflow-x-auto sm:overflow-visible flex-nowrap sm:flex-wrap w-full'>
          {tabs.map((tab, index) => {
            const isActive = index === currentActiveTab;
            const isDisabled = disableAll || tab.disabled;

            return (
              <div key={index} className='relative flex-1 basis-0 group' style={{ overflow: "visible" }}>
                <button
                  onClick={() => onTabChange(index)}
                  className={cn(
                    `flex justify-center items-center w-full px-2.5 py-1 leading-5 text-xs 2xl:text-sm text-truboard-primary font-bold rounded-sm focus:outline-none transition-all duration-150 border-none `,
                    isDisabled
                      ? "bg-gray-0 text-gray-500 cursor-not-allowed hover:border"
                      : isActive
                        ? `${variantClasses[variant]} shadow-sm`
                        : ` hover:bg-gray-50 hover:border-0 ${variant === "outlined" ? "border border-truboard-primary" : ""}`,
                    labelClassName,
                  )}
                  disabled={isDisabled}
                  style={isDisabled ? { backgroundColor: "#ececec", border: "1px solid #ececec" } : {}}>
                  <div className='flex justify-center'>
                    {tab.icon && <span className='mr-2'>{tab.icon}</span>}
                    <span>{tab.label}</span>
                  </div>
                </button>

                {/* Direct submenu attached to tab - no gap */}
                {isActive && tab.subMenuProps && (
                  <div
                    className='absolute top-full left-0 bg-white border-2 border-gray-400 rounded-lg shadow-xl min-w-40 max-w-52 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 '
                    style={{
                      backgroundColor: "white",
                      marginTop: "0.125rem", // Very small gap
                    }}>
                    {tab.subMenuProps.items.map((item, itemIndex) => (
                      <button
                        key={itemIndex}
                        onClick={() => {
                          tab.subMenuProps!.onItemSelect(item.value);
                        }}
                        className='block w-full text-left p-3 text-sm text-red-800 hover:bg-blue-100 hover:text-blue-700 transition-colors duration-200 border-b border-gray-200 last:border-b-0 first:rounded-t-lg last:rounded-b-lg font-medium'>
                        {item.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {rightScrollButton && <div>{rightScrollButton}</div>}
      </div>

      {/* Tab Content */}
      <div className={cn("rounded-b-lg", className)}>{tabs[currentActiveTab]?.content}</div>
    </div>
  );
};

export default Tabs;
