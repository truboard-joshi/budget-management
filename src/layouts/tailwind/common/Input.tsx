import React, { forwardRef } from "react";
import { cn } from "../../../utils/cn";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  className?: string;
  description?: string;
  error?: string;
  icon?: React.ReactNode;
  variant?: "small" | "default" | "large";
}

const Input = forwardRef<HTMLInputElement, InputProps>(({ className, description, error, icon: Icon, variant = "default", ...props }, ref) => {
  // Size variations (compact height)
  const variantStyles = {
    small: "h-6 text-sm px-2",
    default: "h-7 text-sm px-1.5",
    large: "h-9 text-base px-3",
  };

  // Adjust padding if an icon is present
  const iconPadding = Icon ? "pl-8" : "pl-3";

  return (
    <div className='w-full'>
      <div className='relative'>
        {Icon && <div className='absolute left-2 top-1/2 -translate-y-1/2 text-gray-600'>{Icon}</div>}

        <input
          className={cn(
            // Base styles
            "w-full rounded-sm border border-gray-300 bg-white text-gray-900 shadow-sm",
            "focus:outline-none focus:ring-2 focus:ring-truboard-primary focus:border-transparent",
            "placeholder:text-gray-400",
            "transition-all duration-200",
            "disabled:cursor-not-allowed disabled:opacity-60 disabled:bg-gray-100",

            // Error styling
            error && "border-red-500 focus:ring-red-500",

            // Apply size & padding styles
            iconPadding,
            variantStyles[variant],
            className,
          )}
          ref={ref}
          {...props}
        />
      </div>

      {/* Description or error message */}
      {(description || error) && (
        <div className={cn("text-xs leading-tight font-medium mt-1", error ? "text-red-500" : "text-gray-500")}>{error || description}</div>
      )}
    </div>
  );
});

Input.displayName = "Input";

export default Input;
