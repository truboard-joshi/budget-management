import dayjs from "dayjs";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { useEffect, useState } from "react";

const TailwindDatePicker = ({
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
  //#region [useStates]
  const [currentMonth, setCurrentMonth] = useState(() => (value?.[0] ? dayjs(value[0]).startOf("month") : dayjs().startOf("month")));
  const [rangeStart, setRangeStart] = useState<dayjs.Dayjs | null>(value?.[0] ? dayjs(value[0]) : null);
  const [rangeEnd, setRangeEnd] = useState<dayjs.Dayjs | null>(value?.[1] ? dayjs(value[1]) : null);
  const [hoverDate, setHoverDate] = useState<Date | null>(null);
  //#endregion [useStates]

  //#region [useEffects]
  useEffect(() => {
    if (value?.[0] && value?.[1]) {
      const start = dayjs(value[0]);
      const end = dayjs(value[1]);
      const [sortedStart, sortedEnd] = start.isBefore(end) ? [start, end] : [end, start];
      const finalEnd = maxDateLimit && sortedEnd.isAfter(dayjs(maxDateLimit)) ? dayjs(maxDateLimit) : sortedEnd;
      setRangeStart(sortedStart);
      setRangeEnd(finalEnd);
    }
  }, [value, maxDateLimit]);

  useEffect(() => {
    if (value && value[0]) {
      const selectedStart = dayjs(value[0]);
      const maxLimit = maxDateLimit ? dayjs(maxDateLimit) : null;
      const finalMonth = maxLimit && selectedStart.isAfter(maxLimit) ? maxLimit.startOf("month") : selectedStart.startOf("month");
      setCurrentMonth(finalMonth);
    }
  }, [value, maxDateLimit]);

  //#endregion [useEffects]

  const maxSelectableDate = dayjs().add(1, "day");
  const handlePrev = () => setCurrentMonth(currentMonth.subtract(1, "month"));
  const handleNext = () => setCurrentMonth(currentMonth.add(1, "month"));
  const handlePrevYear = () => setCurrentMonth(currentMonth.subtract(1, "year"));
  const handleNextYear = () => setCurrentMonth(currentMonth.add(1, "year"));

  const startOfMonth = currentMonth.startOf("month");
  const calendarStart = startOfMonth.subtract((startOfMonth.day() + 6) % 7, "day");
  const totalCells = 42;

  const handleSelectDate = (date: Date) => {
    const selected = dayjs(date);
    if (!rangeStart || (rangeStart && rangeEnd)) {
      setRangeStart(selected);
      setRangeEnd(null);
    } else {
      if (selected.isAfter(rangeStart) || selected.isSame(rangeStart, "day")) {
        setRangeEnd(selected);
        onChange([rangeStart.toDate(), selected.toDate()]);
      } else {
        setRangeStart(selected);
        setRangeEnd(null);
      }
    }
  };

  const isInRange = (date: dayjs.Dayjs) => {
    if (rangeStart && (rangeEnd || hoverDate)) {
      const start = dayjs(rangeStart);
      const end = rangeEnd ? dayjs(rangeEnd) : dayjs(hoverDate);
      return date.isSame(start, "day") || date.isSame(end, "day") || (date.isAfter(start, "day") && date.isBefore(end, "day"));
    }
    return false;
  };

  return (
    <div className='bm'>
      <div className='w-[275px] min-w-fit bg-white'>
        {/* Header */}
        <div className='flex justify-between items-center mb-1'>
          <div className='flex items-center gap-1'>
            <button onClick={handlePrevYear} className='p-1 hover:bg-gray-100 rounded-full transition-colors duration-200'>
              <ChevronsLeft className='w-4 h-4 text-gray-600' />
            </button>
            <button onClick={handlePrev} className='p-1 hover:bg-gray-100 rounded-full transition-colors duration-200'>
              <ChevronLeft className='w-4 h-4 text-gray-600' />
            </button>
          </div>
          <span className='font-medium text-black text-xs'>{currentMonth.format("MMMM YYYY")}</span>
          <div className='flex items-center gap-1'>
            <button onClick={handleNext} className='p-1 hover:bg-gray-100 rounded-full transition-colors duration-200'>
              <ChevronRight className='w-4 h-4 text-gray-600' />
            </button>
            <button onClick={handleNextYear} className='p-1 hover:bg-gray-100 rounded-full transition-colors duration-200'>
              <ChevronsRight className='w-4 h-4 text-gray-600' />
            </button>
          </div>
        </div>

        {/* Weekdays */}
        <div className='grid grid-cols-7 gap-[1px] text-center text-gray-500 text-xs font-medium'>
          {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map(d => (
            <div key={d} className='p-[1px] pb-1'>
              {d}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className='grid grid-cols-7 gap-1 text-xs'>
          {Array.from({ length: totalCells }).map((_, i) => {
            const day = calendarStart.add(i, "day");
            const dayDate = day.toDate();
            const isWeekend = day.day() === 0 || day.day() === 6;

            const isStart = rangeStart && day.isSame(dayjs(rangeStart), "day");
            const isEnd = rangeEnd && day.isSame(dayjs(rangeEnd), "day");
            const inRange = isInRange(day);

            const isBeforeMin = minDate && day.isBefore(dayjs(minDate), "day");
            const isAfterMax = maxDateLimit && day.isAfter(dayjs(maxDateLimit), "day");
            const isAfterGlobalMax = day.isAfter(maxSelectableDate, "day");
            const isDisabled = isBeforeMin || isAfterMax || isAfterGlobalMax;

            return (
              <button
                key={`day-${i}`}
                disabled={isDisabled}
                onClick={() => !isDisabled && handleSelectDate(dayDate)}
                onMouseEnter={() => setHoverDate(dayDate)}
                className='h-10 w-10 rounded flex items-center justify-center text-xs transition-all duration-200 hover:bg-gray-100'
                style={{
                  backgroundColor: isStart || isEnd ? "#001d56" : inRange ? "#f3f4f6" : "transparent",
                  color: isStart || isEnd ? "#ffffff" : inRange ? "#001d56" : isWeekend && !isDisabled ? "#ef4444" : isDisabled ? "#d1d5db" : "#374151",
                  cursor: isDisabled ? "not-allowed" : "pointer",
                  fontWeight: isStart || isEnd ? "500" : "400",
                }}>
                {day.date()}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TailwindDatePicker;
