import React from "react";
import { cn } from "../../../utils/cn";

interface SwitchProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(({ className, checked, onChange, disabled, ...props }, ref) => {
  return (
    <label className={cn("relative inline-flex h-6 w-11 cursor-pointer items-center", "disabled:cursor-not-allowed", className)}>
      <input type='checkbox' role='switch' checked={checked} onChange={onChange} disabled={disabled} ref={ref} className='sr-only peer' {...props} />
      <div
        className={cn(
          "h-6 w-11 rounded-full transition-colors",
          "border-2 border-transparent",
          "peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2",
          "peer-disabled:opacity-50",
          "peer-checked:bg-truboard-primary",
          "peer-checked:border-truboard-primary",
          "peer-checked:shadow-inner",
          "peer-not-checked:bg-input",
        )}></div>
      <div
        className={cn(
          "pointer-events-none absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-background shadow-lg transition-transform",
          "peer-checked:translate-x-5 peer-not-checked:translate-x-0",
        )}></div>
    </label>
  );
});

Switch.displayName = "Switch";

export default Switch;
