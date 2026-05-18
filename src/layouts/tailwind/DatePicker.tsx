import React, { useState, useRef } from "react";
import { CalendarIcon, ChevronLeft, ChevronRight, X } from "lucide-react";
import { DayPicker, DateRange } from "react-day-picker";
import dayjs from "dayjs";
import { cn } from "../../utils/cn";

import "react-day-picker/dist/style.css";
import useOnClickOutside from "../../utils/hooks/useOnClickOutside";

// Types
type BaseProps = {
  error?: string;
  description?: string;
  className?: string;
  disabled?: boolean;
  fromDate?: Date;
  toDate?: Date;
  placeholder?: string;
  variant?: "small" | "default" | "large";
  clearable?: boolean;
};

type SingleProps = BaseProps & {
  mode: "single";
  value?: Date;
  onChange: (val?: Date) => void;
};

type RangeProps = BaseProps & {
  mode: "range";
  value?: DateRange;
  onChange: (val?: DateRange) => void;
};

type DatePickerProps = SingleProps | RangeProps;

const dayPickerClassNames = {
  months: "flex flex-col sm:flex-row sm:space-x-1 gap-1 pb-1", // reduced space
  month: "space-y-1", // tighter spacing
  caption: "flex justify-between items-center relative mb-1",
  caption_label: "text-sm font-semibold text-gray-900 ml-2",
  nav: "flex items-center gap-1", // tighter icons
  nav_button: cn(
    "flex items-center justify-center h-7 w-7 rounded-lg border border-gray-200 bg-white text-gray-600",
    "hover:bg-blue-50 transition-colors shadow-sm active:scale-95"
  ),
  nav_button_previous: "absolute left-1",
  nav_button_next: "absolute right-1",

  table: "w-full border-collapse",
  head_row: "flex justify-between mb-0.5",
  head_cell: "w-8 h-8 text-xs font-semibold text-gray-400 text-center",

  row: "flex justify-between mb-0.5",
  cell: "relative w-8 h-8 text-center text-sm",

  day: cn(
    "w-8 h-8 flex items-center justify-center rounded-md transition",
    "text-gray-800 font-medium hover:bg-blue-50 hover:text-blue-700",
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
  ),
  day_selected:
    "bg-blue-600 text-white font-semibold hover:bg-blue-700 ring-2 ring-blue-400",
  day_today: "border-2 border-blue-400 text-blue-600 font-bold bg-blue-50",
  day_outside: "text-gray-300",
  day_disabled: "text-gray-300 opacity-50 cursor-not-allowed",
  day_range_middle: "bg-blue-100 text-blue-700 rounded-md",
  day_range_start: "bg-blue-600 text-white font-semibold rounded-l-md",
  day_range_end: "bg-blue-600 text-white font-semibold rounded-r-md",
  day_hidden: "invisible",
};

const dayPickerComponents = {
  IconLeft: (props) => <ChevronLeft className="h-4 w-4" {...props} />,
  IconRight: (props) => <ChevronRight className="h-4 w-4" {...props} />,
};

export const DatePicker = React.forwardRef<HTMLDivElement, DatePickerProps>(
  (
    {
      mode,
      value,
      onChange,
      error,
      description,
      className,
      disabled,
      placeholder = "Pick a date",
      fromDate,
      toDate,
      variant = "default",
      clearable = false,
    },
    ref
  ) => {
    const [open, setOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement | null>(null);
    useOnClickOutside(wrapperRef, () => setOpen(false));

    const variantStyles = {
      small: "h-7 text-sm",
      default: "h-9 text-sm",
      large: "h-12 text-base",
    };

    const renderDisplay = () => {
      if (mode === "single") {
        return value ? dayjs(value).format("LL") : placeholder;
      } else {
        if (!value?.from) return placeholder;
        const from = dayjs(value.from).format("LL");
        const to = value.to ? dayjs(value.to).format("LL") : "";
        return to ? `${from} - ${to}` : from;
      }
    };

    const handleSelect = (selected) => {
      onChange(selected);
      if (
        mode === "single" ||
        (mode === "range" && selected?.from && selected?.to)
      ) {
        setOpen(false);
      }
    };

    return (
      <div ref={ref} className={cn("relative w-full", className)}>
        <div className="relative w-full flex items-center">
          <button
            type="button"
            disabled={disabled}
            className={cn(
              "flex items-center justify-start text-left font-normal w-full",
              "pl-3 rounded-md border bg-white pr-8", // add pr-8 for clear button space
              "transition-colors duration-200",
              "focus:outline-none focus:ring-2",
              "disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-gray-100",
              error
                ? "border-red-500 focus:ring-red-500"
                : "border-gray-300 focus:ring-truboard-primary",
              !value && "text-muted-foreground",
              variantStyles[variant]
            )}
            onClick={() => setOpen((prev) => !prev)}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            <span>{renderDisplay()}</span>
          </button>
          {clearable && value && !disabled && (
            <button
              type="button"
              aria-label="Clear date"
              className="absolute right-2 text-gray-400 hover:text-red-500 focus:outline-none"
              style={{ background: "none", border: "none", padding: 0 }}
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                onChange(undefined);
              }}
            >
              <X size={16} />
            </button>
          )}
        </div>

        {open && (
          <div
            ref={wrapperRef}
            className="absolute z-50 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg w-auto p-2"
          >
            {mode === "single" ? (
              <DayPicker
                mode="single"
                selected={value as Date}
                onSelect={handleSelect as (date: Date | undefined) => void}
                fromDate={fromDate}
                toDate={toDate}
                showOutsideDays
                initialFocus
                className="p-0"
                classNames={dayPickerClassNames}
                components={dayPickerComponents}
                style={{ margin: "2px" }}
              />
            ) : (
              <DayPicker
                mode="range"
                selected={value as DateRange}
                onSelect={
                  handleSelect as (range: DateRange | undefined) => void
                }
                fromDate={fromDate}
                toDate={toDate}
                showOutsideDays
                initialFocus
                className="p-0"
                classNames={dayPickerClassNames}
                components={dayPickerComponents}
              />
            )}
          </div>
        )}

        {(description || error) && (
          <p
            className={cn(
              "mt-1 text-xs",
              error ? "text-red-500" : "text-gray-500"
            )}
          >
            {error || description}
          </p>
        )}
      </div>
    );
  }
);
DatePicker.displayName = "DatePicker";
