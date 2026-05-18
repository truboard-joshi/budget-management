import React, { ButtonHTMLAttributes } from "react";
import clsx from "clsx";

type ButtonProps = {
  children: React.ReactNode;
  color?: "primary" | "secondary" | "success" | "danger" | "warning" | "info";
  variant?: "filled" | "outline" | "light" | "ghost";
  size?: "xxs" | "xs" | "sm" | "md" | "lg";
  radius?: "sm" | "md" | "lg" | "xl" | "2xl" | "full" | "none";
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
} & ButtonHTMLAttributes<HTMLButtonElement>;

const Button: React.FC<ButtonProps> = ({
  children,
  color = "primary",
  variant = "filled",
  size = "sm",
  radius,
  disabled = false,
  fullWidth = false,
  className,
  onClick,
  ...props
}) => {
  // Structural base — always applied
  const baseStyles =
    "inline-flex items-center justify-center font-medium transition-all duration-150 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 active:scale-[0.98] whitespace-nowrap select-none";

  const colorStyles = {
    primary: {
      filled: "bg-truboard-primary text-white hover:bg-truboard-primary-700 focus-visible:ring-truboard-primary/40 shadow-sm shadow-truboard-primary/20",
      outline: "border border-truboard-primary text-truboard-primary bg-transparent hover:bg-truboard-primary-50 focus-visible:ring-truboard-primary/30",
      light: "bg-truboard-primary-50 text-truboard-primary hover:bg-truboard-primary-100 focus-visible:ring-truboard-primary/30",
      ghost: "text-truboard-primary bg-transparent hover:bg-truboard-primary-50 focus-visible:ring-truboard-primary/30",
    },
    secondary: {
      filled:
        "bg-truboard-secondary text-white hover:bg-truboard-secondary-700 focus-visible:ring-truboard-secondary/40 shadow-sm shadow-truboard-secondary/20",
      outline:
        "border border-truboard-secondary text-truboard-secondary bg-transparent hover:bg-truboard-secondary-50 focus-visible:ring-truboard-secondary/30",
      light: "bg-gray-100 text-gray-700 hover:bg-gray-200 focus-visible:ring-gray-300",
      ghost: "text-truboard-secondary bg-transparent hover:bg-truboard-secondary-50 focus-visible:ring-truboard-secondary/30",
    },
    success: {
      filled: "bg-green-500 text-white hover:bg-green-600 focus-visible:ring-green-300 shadow-sm shadow-green-500/20",
      outline: "border border-green-500 text-green-600 bg-transparent hover:bg-green-50 focus-visible:ring-green-300",
      light: "bg-green-50 text-green-600 hover:bg-green-100 focus-visible:ring-green-300",
      ghost: "text-green-600 bg-transparent hover:bg-green-50 focus-visible:ring-green-300",
    },
    danger: {
      filled: "bg-red-500 text-white hover:bg-red-600 focus-visible:ring-red-300 shadow-sm shadow-red-500/20",
      outline: "border border-red-500 text-red-600 bg-transparent hover:bg-red-50 focus-visible:ring-red-300",
      light: "bg-red-50 text-red-600 hover:bg-red-100 focus-visible:ring-red-300",
      ghost: "text-red-600 bg-transparent hover:bg-red-50 focus-visible:ring-red-300",
    },
    warning: {
      filled: "bg-amber-500 text-white hover:bg-amber-600 focus-visible:ring-amber-300 shadow-sm shadow-amber-500/20",
      outline: "border border-amber-500 text-amber-600 bg-transparent hover:bg-amber-50 focus-visible:ring-amber-300",
      light: "bg-amber-50 text-amber-600 hover:bg-amber-100 focus-visible:ring-amber-300",
      ghost: "text-amber-600 bg-transparent hover:bg-amber-50 focus-visible:ring-amber-300",
    },
    info: {
      filled: "bg-teal-500 text-white hover:bg-teal-600 focus-visible:ring-teal-300 shadow-sm shadow-teal-500/20",
      outline: "border border-teal-500 text-teal-600 bg-transparent hover:bg-teal-50 focus-visible:ring-teal-300",
      light: "bg-teal-50 text-teal-600 hover:bg-teal-100 focus-visible:ring-teal-300",
      ghost: "text-teal-600 bg-transparent hover:bg-teal-50 focus-visible:ring-teal-300",
    },
  };

  // Fixed-height sizes that match Select trigger heights (h-5/6/7/9/11)
  const sizeStyles = {
    xxs: "h-5 px-1.5 text-[10px] gap-1",
    xs: "h-6 px-2 text-xs gap-1",
    sm: "h-7 px-2.5 text-sm gap-1.5",
    md: "h-9 px-4 text-sm gap-2",
    lg: "h-11 px-5 text-base gap-2",
  };

  const radiusMap: Record<string, string> = {
    none: "rounded-none",
    sm: "rounded-sm",
    md: "rounded-md",
    lg: "rounded-lg",
    xl: "rounded-xl",
    "2xl": "rounded-2xl",
    full: "rounded-full",
  };

  const classes = clsx(
    baseStyles,
    colorStyles[color]?.[variant],
    sizeStyles[size],
    fullWidth && "w-full",
    disabled && "opacity-50 cursor-not-allowed pointer-events-none",
    radius ? radiusMap[radius] : "rounded",
    className,
  );

  return (
    <button className={classes} disabled={disabled} onClick={onClick} {...props}>
      {children}
    </button>
  );
};

export default Button;
