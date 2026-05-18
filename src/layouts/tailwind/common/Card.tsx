import clsx from "clsx";
import React from "react";

type CardProps = {
  title?: string;
  description?: string;
  icon?: string;
  image?: string;
  withBorder?: boolean;
  shadow?: string;
  radius?: string;
  children?: React.ReactNode;
  className?: string;
  contentClassName?: string;
  titleClass?: string;
  align?: "left" | "center" | "right";
} & React.HTMLProps<HTMLDivElement>;

const Card: React.FC<CardProps> = ({
  title,
  description,
  icon,
  image,
  withBorder,
  shadow = "shadow-sm",
  radius = "rounded",
  children,
  className,
  contentClassName = "p-2",
  titleClass,
  align = "left",
  ...props
}) => {
  const justifyClass = {
    left: "justify-start",
    center: "justify-center",
    right: "justify-end",
  };
  return (
    <div className={clsx("overflow-visible bg-white", withBorder && "border border-truboard-primary-200", shadow, radius, className)} {...props}>
      {image && <img src={image} alt='image' className='w-full h-fit' />}
      <div className={clsx(contentClassName)}>
        {(title || icon) && (
          <div className={clsx("flex items-center space-x-1.5 mb-1", justifyClass[align])}>
            {icon && <img src={icon} alt='icon' className='w-6 h-6' />}
            {title && <div className={clsx("text-base font-semibold text-truboard-primary", titleClass)}>{title}</div>}
          </div>
        )}
        {description && <p className='text-truboard-dark text-lg mb-2'>{description}</p>}
        {children}
      </div>
    </div>
  );
};

export default Card;
