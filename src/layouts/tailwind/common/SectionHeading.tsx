import React from "react";
import clsx from "clsx";

interface SectionHeadingProps {
  children: React.ReactNode;
  className?: string;
}

const SectionHeading: React.FC<SectionHeadingProps> = ({ children, className }) => {
  return <h4 className={clsx("text-[#001D56] text-center text-lg font-semibold", className)}>{children}</h4>;
};

export default SectionHeading;
