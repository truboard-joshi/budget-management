import React from "react";
import clsx from "clsx";

interface BadgeProps {
  children: React.ReactNode;
  color?: "teal" | "blue" | "red" | "gray" | "green";
  className?: string;
}

const colorMap: Record<NonNullable<BadgeProps["color"]>, string> = {
  teal: "bg-teal-600",
  blue: "bg-blue-600",
  red: "bg-red-600",
  gray: "bg-gray-600",
  green: "bg-green-600",
};

export const Badge: React.FC<BadgeProps> = ({ children, color = "gray", className }) => {
  const selectedColor = colorMap[color];

  return (
    <div
      className={clsx("inline-flex items-center px-2 py-0.5 h-5 rounded-full text-white text-[0.375rem] md:text-xxs font-semibold", selectedColor, className)}>
      {children}
    </div>
  );
};
