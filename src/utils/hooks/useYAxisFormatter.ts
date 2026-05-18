import { useMemo } from "react";

interface UseYAxisFormatterProps {
  data: any[];
  dataKeys: string[];
  yAxisLabel: string;
}

interface UseYAxisFormatterReturn {
  formatYAxisValue: (value: number) => string;
  yAxisLabel: string;
}

export const useYAxisFormatter = ({ data, dataKeys, yAxisLabel }: UseYAxisFormatterProps): UseYAxisFormatterReturn => {
  const formatYAxisValue = (value: number) => {
    // Check if value has 6 or more digits (>= 100000) - lakhs
    if (value >= 100000) {
      return (value / 100000).toString();
    }
    // Check if value has 4 or more digits (>= 1000) - thousands
    if (value >= 1000) {
      return (value / 1000).toString();
    }
    return value.toString();
  };

  const hasLakhValues = useMemo(() => {
    return data.some(item => dataKeys.some(key => item[key] >= 100000));
  }, [data, dataKeys]);

  const hasThousandValues = useMemo(() => {
    return data.some(item => dataKeys.some(key => item[key] >= 1000 && item[key] < 100000));
  }, [data, dataKeys]);

  const formattedYAxisLabel = useMemo(() => {
    if (hasLakhValues) {
      return `${yAxisLabel} (in lakhs)`;
    }
    if (hasThousandValues) {
      return `${yAxisLabel} (in thousands)`;
    }
    return yAxisLabel;
  }, [hasLakhValues, hasThousandValues, yAxisLabel]);

  return {
    formatYAxisValue,
    yAxisLabel: formattedYAxisLabel,
  };
};
