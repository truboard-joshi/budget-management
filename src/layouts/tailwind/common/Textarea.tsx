import React from "react";
import { cn } from "../../../utils/cn";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  className?: string;
  description?: string;
  error?: string;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, description, error, ...props }, ref) => {
  return (
    <div className='w-full'>
      <textarea
        rows={props?.rows || 4}
        className={cn(
          "px-3 py-2 w-full rounded-md border border-gray-300  text-gray-900",
          "focus:outline-none focus:ring-2 focus:ring-truboard-primary focus:border-transparent",
          "placeholder:text-gray-500",
          "disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-gray-100",
          error && "border-red-500 focus:ring-red-500",
          className,
        )}
        ref={ref}
        {...props}
      />

      {/* Description or error message */}
      {(description || error) && (
        <div className={cn("mt-0.5 ml-0.5 text-sm", error ? "text-red-500" : "text-gray-500")}>
          {/* If both are present, error will be shown */}
          {error || description}
        </div>
      )}
    </div>
  );
});

Textarea.displayName = "Textarea";

export default Textarea;
