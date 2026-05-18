import React, { useState, useRef, useEffect } from "react";
import clsx from "clsx";

type TooltipProps = {
  content: React.ReactNode;
  children: React.ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  sideOffset?: number;
  className?: string;
};

const Tooltip: React.FC<TooltipProps> = ({ content, children, side = "top", sideOffset = 8, className }) => {
  const [isVisible, setIsVisible] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);

  // Close tooltip if user clicks outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (tooltipRef.current && !tooltipRef.current.contains(e.target as Node) && !triggerRef.current?.contains(e.target as Node)) {
        setIsVisible(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const positionClasses = () => {
    switch (side) {
      case "top":
        return `bottom-full left-1/2 -translate-x-1/2 mb-[${sideOffset}px]`;
      case "right":
        return `left-full top-1/2 -translate-y-1/2 ml-[${sideOffset}px]`;
      case "bottom":
        return `top-full left-1/2 -translate-x-1/2 mt-[${sideOffset}px]`;
      case "left":
        return `right-full top-1/2 -translate-y-1/2 mr-[${sideOffset}px]`;
      default:
        return "";
    }
  };

  return (
    <div className='relative inline-block' ref={triggerRef}>
      <div
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
        className={clsx("inline-flex justify-center items-center gap-2", "focus:outline-hidden", className)}>
        {children}
        {isVisible && (
          <div
            ref={tooltipRef}
            className={clsx(
              "absolute z-10 inline-block text-xs font-medium text-white",
              "opacity-100 visible transition-opacity",
              "py-1 px-2 rounded-md shadow-2xs bg-gray-900 dark:bg-neutral-700",
              positionClasses(),
            )}
            role='tooltip'>
            {content}
          </div>
        )}
      </div>
    </div>
  );
};

export default Tooltip;
