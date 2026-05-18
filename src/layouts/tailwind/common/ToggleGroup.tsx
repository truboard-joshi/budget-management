import React from "react";
import { cn } from "../../../utils/cn";

type ToggleGroupProps = {
  type: "single" | "multiple";
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: string | string[]) => void;
  className?: string;
  variant?: "filled" | "outline";
  size?: "sm" | "md" | "lg";
  color?: "primary" | "secondary" | "gray";
  fullWidth?: boolean;
  disabled?: boolean;
  children?: React.ReactNode;
};

type ToggleGroupItemProps = {
  value: string;
  label?: string;
  disabled?: boolean;
  className?: string;
  children?: React.ReactNode;
};

const colorVariants = {
  primary: {
    filled: "bg-truboard-primary text-white hover:bg-truboard-primary-600",
    outline: "border-truboard-primary bg-truboard-primary text-white hover:bg-truboard-primary-600",
  },
  secondary: {
    filled: "bg-truboard-secondary text-white hover:bg-truboard-secondary-600",
    outline: "border-truboard-secondary text-truboard-secondary hover:bg-truboard-secondary-50",
  },
  gray: {
    filled: "bg-gray-800 text-white hover:bg-gray-700",
    outline: "border-gray-800 text-gray-800 hover:bg-gray-50",
  },
};

const sizeVariants = {
  sm: "px-2.5 py-1 text-sm",
  md: "px-3 py-1.5 text-base",
  lg: "px-4 py-2 text-lg",
};

const ToggleGroupContext = React.createContext<{
  type: "single" | "multiple";
  value: string | string[];
  onChange: (itemValue: string) => void;
  variant: "filled" | "outline";
  size: "sm" | "md" | "lg";
  color: "primary" | "secondary" | "gray";
  disabled: boolean;
} | null>(null);

export const ToggleGroup: React.FC<ToggleGroupProps> = ({
  type = "single",
  value,
  defaultValue,
  onValueChange,
  className,
  variant = "filled",
  size = "sm",
  color = "primary",
  fullWidth = false,
  disabled = false,
  children,
}) => {
  const [internalValue, setInternalValue] = React.useState<string | string[]>(value || defaultValue || (type === "single" ? "" : []));

  React.useEffect(() => {
    if (value !== undefined) {
      setInternalValue(value);
    }
  }, [value]);

  const handleChange = React.useCallback(
    (itemValue: string) => {
      if (disabled) return;

      const newValue =
        type === "single"
          ? itemValue
          : Array.isArray(internalValue)
          ? internalValue.includes(itemValue)
            ? internalValue.filter(v => v !== itemValue)
            : [...internalValue, itemValue]
          : [itemValue];

      setInternalValue(newValue);
      onValueChange?.(newValue);
    },
    [type, internalValue, onValueChange, disabled],
  );

  return (
    <ToggleGroupContext.Provider value={{ type, value: internalValue, onChange: handleChange, variant, size, color, disabled }}>
      <div
        className={cn(
          "inline-flex gap-1 rounded-md bg-white p-1",
          variant === "outline" && "border border-gray-200",
          fullWidth && "w-full",
          disabled && "opacity-50 cursor-not-allowed",
          className,
        )}>
        {children}
      </div>
    </ToggleGroupContext.Provider>
  );
};

export const ToggleGroupItem: React.FC<ToggleGroupItemProps> = ({ value, label, disabled: itemDisabled, className, children }) => {
  const context = React.useContext(ToggleGroupContext);
  if (!context) throw new Error("ToggleGroupItem must be used within a ToggleGroup");

  const { type, value: selectedValue, onChange, variant, size, color, disabled: groupDisabled } = context;
  const isSelected = type === "single" ? selectedValue === value : Array.isArray(selectedValue) && selectedValue.includes(value);

  const isDisabled = groupDisabled || itemDisabled;

  return (
    <button
      type='button'
      onClick={() => !isDisabled && onChange(value)}
      disabled={isDisabled}
      className={cn(
        "flex items-center justify-center rounded-[4px] font-medium transition-all",
        "focus:outline-none focus:ring-2 focus:ring-truboard-primary-300 focus:ring-offset-2",
        "disabled:pointer-events-none disabled:opacity-50",
        variant === "outline" && "border-2",
        isSelected ? colorVariants[color][variant] : "text-gray-700 hover:bg-gray-100",
        sizeVariants[size],
        className,
      )}>
      {label || children}
    </button>
  );
};

// Example usage:
// <ToggleGroup type="single" defaultValue="center" onValueChange={(value) => console.log(value)}>
//   <ToggleGroupItem value="left">Left</ToggleGroupItem>
//   <ToggleGroupItem value="center">Center</ToggleGroupItem>
//   <ToggleGroupItem value="right">Right</ToggleGroupItem>
// </ToggleGroup>
