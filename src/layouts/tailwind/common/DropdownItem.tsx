import type { ReactNode } from "react";
import { cn } from "../../../utils/cn";

type DropdownItemProps = {
  label: ReactNode;
  icon?: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
};

export const DropdownItem = ({ label, icon, onClick, disabled = false }: DropdownItemProps) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={cn(
      "text-black text-[8px] p-0.5 w-full text-left flex items-center gap-1 focus:outline-none",
      disabled ? "text-gray-400 bg-gray-100 cursor-not-allowed opacity-80" : "hover:bg-gray-100",
    )}>
    {icon && <span className='w-3 h-3'>{icon}</span>}
    <span className='text-xxs'>{label}</span>
  </button>
);
