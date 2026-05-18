import React from "react";
import { cn } from "../../../utils/cn";

// === RadioGroup ===
export const RadioGroup = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<"div">>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("flex flex-col gap-1", className)} role='radiogroup' {...props} />
));
RadioGroup.displayName = "RadioGroup";

// === RadioItem ===
type RadioItemProps = React.ComponentPropsWithoutRef<"input"> & {
  label: string;
  checkedColor?: "primary" | "secondary" | "gray";
};

export const RadioItem = React.forwardRef<HTMLInputElement, RadioItemProps>(({ className, label, checkedColor = "primary", ...props }, ref) => {
  const colorVariants = {
    primary: "peer-checked:border-blue-500 peer-checked:bg-blue-500",
    secondary: "peer-checked:border-green-500 peer-checked:bg-green-500",
    gray: "peer-checked:border-pink-500 peer-checked:bg-pink-500",
  };

  return (
    <label className={cn("flex items-center gap-2 cursor-pointer px-1 py-0.5 rounded w-full hover:bg-gray-100 transition", className)}>
      <input
        type='radio'
        ref={ref}
        className={cn(
          "peer appearance-none h-4 w-4 rounded-full border border-gray-400 bg-white",
          "checked:border-[5px]",
          colorVariants[checkedColor],
          "focus:outline-none focus:ring-1 focus:ring-blue-400 focus:ring-offset-0",
        )}
        {...props}
      />
      <span className='text-xs text-gray-800'>{label}</span>
    </label>
  );
});
RadioItem.displayName = "RadioItem";
