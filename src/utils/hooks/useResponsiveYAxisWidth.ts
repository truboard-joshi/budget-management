import { useEffect, useState } from "react";

type YAxisSize = "sm" | "md" | "lg" | "xlg" | "xxlg";

const Y_AXIS_WIDTHS = {
  sm: 32,
  md: 40,
  lg: 48,
  xlg: 56,
  xxlg: 72,
};

/**
 * Returns responsive Y-axis width based on screen size
 * @param defaultSize - The default size to use (defaults to 'md')
 * @returns The responsive width value
 */
export const useResponsiveYAxisWidth = (defaultSize: YAxisSize = "md"): number => {
  const [width, setWidth] = useState<number>(Y_AXIS_WIDTHS[defaultSize]);

  useEffect(() => {
    const updateWidth = () => {
      const screenWidth = window.innerWidth;

      // Tailwind breakpoints
      if (screenWidth >= 1536) {
        // 2xl
        setWidth(Y_AXIS_WIDTHS.md);
      } else if (screenWidth >= 1280) {
        // xl
        setWidth(Y_AXIS_WIDTHS.lg);
      } else if (screenWidth >= 1024) {
        // lg
        setWidth(Y_AXIS_WIDTHS.lg);
      } else if (screenWidth >= 768) {
        // md
        setWidth(Y_AXIS_WIDTHS.xlg);
      } else {
        // sm and below
        setWidth(Y_AXIS_WIDTHS.xlg);
      }
    };

    updateWidth();
    window.addEventListener("resize", updateWidth);

    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  return width;
};
