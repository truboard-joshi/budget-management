import React, { ReactNode } from "react";
import { cn } from "../../../utils/cn";

type CardProps = {
  title?: string;
  description?: string | ReactNode;
  icon?: string; // Path to an SVG or other image icon
  image?: string; // Path to an SVG or other image icon
  withBorder?: boolean;
  headingBorder?: boolean;
  shadow?: string;
  radius?: string;
  padding?: string; // Optional Tailwind padding class
  titlePadding?: string; // Optional Tailwind padding class
  children?: ReactNode; // Allows additional custom content
  sideButtons?: ReactNode; // For buttons or actions on the side of the header
  className?: string;
} & React.HTMLProps<HTMLDivElement>;

const Card: React.FC<CardProps> = ({
  title,
  description,
  icon,
  image,
  withBorder,
  headingBorder,
  shadow = "shadow",
  radius = "rounded", // Using custom radius defined in Tailwind config
  padding = "p-1", // Using custom padding defined in Tailwind config
  titlePadding = "pl-2",
  children,
  sideButtons,
  className,
  ...props
}) => {
  return (
    <div
      className={`overflow-y-scroll:auto bg-white ${className} ${withBorder ? "border border-truboard-primary-200" : ""
        } ${shadow} ${radius}`}
      {...props}
    >
      {image && <img src={image} alt="icon" className="w-full h-fit" />}
      <div className={padding}>
        <div
          className={cn(
            "flex justify-between items-center",
            headingBorder ? "border-b border-truboard-primary-200" : "",
          )}
        >
          {title && (
            <div
              className={cn(
                "pb-1 flex items-center space-x-1.5",
                headingBorder ? "border-b border-truboard-primary-200" : "",
              )}
            >
              {icon && (
                <img src={icon} alt="icon" className="w-6 h-6" /> // Icon size
              )}
              <h2
                className={`text-md font-semibold text-truboard-primary ${titlePadding}`}
              >
                {title}
              </h2>
            </div>
          )}
          {sideButtons && <div className="ml-auto">{sideButtons}</div>}
        </div>
        <div className="space-y-1">
          {description && (
            <p className="text-truboard-dark text-lg">{description}</p>
          )}
          {children && <div className="text-md">{children}</div>}
        </div>
      </div>
    </div>
  );
};

export default Card;
