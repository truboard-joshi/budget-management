import { useEffect, useState } from "react";

/**
 * Returns responsive X-axis height based on screen size and whether it's a week period
 * @param isWeekPeriod - Whether the data represents a week period (requires more height)
 * @returns The responsive height value in pixels
 */
export const useResponsiveXAxisHeight = (isWeekPeriod: boolean): number => {
  const [height, setHeight] = useState<number>(isWeekPeriod ? 80 : 64);

  useEffect(() => {
    const updateHeight = () => {
      const screenWidth = window.innerWidth;

      // Tailwind breakpoints
      if (screenWidth >= 1280) {
        // xl
        setHeight(isWeekPeriod ? 88 : 72);
      } else if (screenWidth >= 768) {
        // md
        setHeight(isWeekPeriod ? 64 : 48);
      } else {
        // sm and below
        setHeight(isWeekPeriod ? 88 : 56);
      }
    };

    updateHeight();
    window.addEventListener("resize", updateHeight);

    return () => window.removeEventListener("resize", updateHeight);
  }, [isWeekPeriod]);

  return height;
};
