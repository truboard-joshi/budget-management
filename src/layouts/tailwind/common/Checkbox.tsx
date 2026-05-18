import React from "react";
import { CheckIcon } from "lucide-react";
import { cn } from "../../../utils/cn";

interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  labelColor?: string;
  variant?: "default" | "primary" | "secondary";
}

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, checked, onChange, disabled, variant = "default", label, labelColor, ...props }, ref) => {
    const variantStyles = {
      default: "peer-checked:bg-gray-500 peer-checked:border-gray-200",
      primary: "peer-checked:bg-truboard-primary peer-checked:border-truboard-primary-400",
      secondary: "peer-checked:bg-truboard-secondary peer-checked:border-gray-200",
    };

    return (
      <label className={cn("relative inline-flex items-center gap-2", "cursor-pointer disabled:cursor-not-allowed", className)}>
        <input type='checkbox' checked={checked} onChange={onChange} disabled={disabled} ref={ref} className='peer sr-only' {...props} />
        <div
          className={cn(
            "box-border size-6 rounded-md border-2 border-gray-300 bg-white transition-colors flex-shrink-0",
            "flex items-center justify-center",
            "peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2",
            "peer-disabled:opacity-50",
            "peer-checked:text-white",
            variantStyles[variant],
          )}
          aria-hidden='true'>
          {checked && <CheckIcon className='size-4' />}
        </div>
        {label && <span className={cn("text-sm", labelColor || "text-white", "select-none", disabled && "opacity-50")}>{label}</span>}
      </label>
    );
  },
);

Checkbox.displayName = "Checkbox";

export default Checkbox;
