import dayjs from "dayjs";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

const TailwindMonthPicker = ({
  value,
  onChange,
  minDate,
  maxDateLimit,
}: {
  value?: [Date, Date];
  onChange: (range: [Date, Date]) => void;
  minDate?: Date;
  maxDateLimit?: Date;
}) => {
  const [currentYear, setCurrentYear] = useState(() => (value?.[0] ? dayjs(value[0]).startOf("year") : dayjs().startOf("year")));
  const [rangeStart, setRangeStart] = useState<dayjs.Dayjs | null>(value?.[0] ? dayjs(value[0]) : null);
  const [rangeEnd, setRangeEnd] = useState<dayjs.Dayjs | null>(value?.[1] ? dayjs(value[1]) : null);
  const [hoverDate, setHoverDate] = useState<Date | null>(null);

  const handleSelectMonth = (monthIndex: number) => {
    const selected = currentYear.month(monthIndex);
    if (!rangeStart || (rangeStart && rangeEnd)) {
      setRangeStart(selected);
      setRangeEnd(null);
    } else {
      if (selected.isAfter(rangeStart, "month") || selected.isSame(rangeStart, "month")) {
        setRangeEnd(selected);
        onChange([rangeStart.toDate(), selected.toDate()]);
      } else {
        setRangeStart(selected);
        setRangeEnd(null);
      }
    }
  };

  const isInRange = (month: dayjs.Dayjs) => {
    if (rangeStart && (rangeEnd || hoverDate)) {
      const start = rangeStart.startOf("month");
      const end = rangeEnd ? rangeEnd.startOf("month") : dayjs(hoverDate).startOf("month");
      return month.isSame(start, "month") || month.isSame(end, "month") || (month.isAfter(start, "month") && month.isBefore(end, "month"));
    }
    return false;
  };

  return (
    <div className='bm'>
      <div className='w-[275px] min-w-fit bg-white'>
        {/* Header */}
        <div className='flex justify-between items-center mb-1'>
          <button onClick={() => setCurrentYear(currentYear.subtract(1, "year"))}>
            <ChevronLeft className='w-4 h-4 text-gray-600' />
          </button>
          <span className='font-medium text-black text-xs'>{currentYear.format("YYYY")}</span>
          <button onClick={() => setCurrentYear(currentYear.add(1, "year"))}>
            <ChevronRight className='w-4 h-4 text-gray-600' />
          </button>
        </div>

        {/* Month Grid */}
        <div className='grid grid-cols-3 gap-[2px] text-center text-gray-500 text-xs font-medium'>
          {Array.from({ length: 12 }).map((_, monthIndex) => {
            const month = currentYear.month(monthIndex);
            const isStart = rangeStart && month.isSame(rangeStart, "month");
            const isEnd = rangeEnd && month.isSame(rangeEnd, "month");
            const inRange = isInRange(month);

            const isBeforeMin = minDate && month.isBefore(dayjs(minDate), "month");
            const isAfterMax = maxDateLimit && month.isAfter(dayjs(maxDateLimit), "month");
            const isDisabled = isBeforeMin || isAfterMax;

            return (
              <button
                key={monthIndex}
                disabled={isDisabled}
                onClick={() => !isDisabled && handleSelectMonth(monthIndex)}
                onMouseEnter={() => setHoverDate(month.toDate())}
                className={`py-3 transition-all duration-150 ${
                  isStart || isEnd
                    ? "bg-truboard-primary text-white"
                    : inRange
                      ? "bg-[#e8e8e8]"
                      : isDisabled
                        ? "text-gray-400 cursor-not-allowed"
                        : "hover:bg-gray-100 text-gray-800"
                }`}>
                {month.format("MMM")}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
export default TailwindMonthPicker;
