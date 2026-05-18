import { ChevronLeftCircle, ChevronRightCircle, XIcon } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";

interface DateFieldProps {
  label: string;
  value: Date | null;
  onChange: (date: Date | null) => void;
  minDate?: Date;
  maxDate?: Date;
  error?: string;
  required?: boolean;
  className?: string;
  widthClass?: string;
  heightClass?: string;
  placeholder?: string;
  dateFormat?: string;
  showClearButton?: boolean;
}

const DateField: React.FC<DateFieldProps> = ({
  label,
  value,
  onChange,
  minDate,
  maxDate,
  error,
  required = false,
  className = "",
  widthClass = "w-full max-w-xs",
  heightClass = "h-8",
  placeholder = "Select date",
  showClearButton = true,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(() => (value ? value.getMonth() : new Date().getMonth()));
  const [currentYear, setCurrentYear] = useState(() => (value ? value.getFullYear() : new Date().getFullYear()));

  const ref = useRef<HTMLDivElement | null>(null);

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();

  const formatDate = (date: Date) =>
    date.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  const handleSelectDate = (e: React.MouseEvent, day: number) => {
    e.stopPropagation();
    const selected = new Date(currentYear, currentMonth, day);
    if (minDate && selected < minDate) return;
    if (maxDate && selected > maxDate) return;
    onChange(selected);
    setIsOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null);
  };

  const prevMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentMonth(prev => {
      if (prev === 0) {
        setCurrentYear(y => y - 1);
        return 11;
      }
      return prev - 1;
    });
  };

  const nextMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentMonth(prev => {
      if (prev === 11) {
        setCurrentYear(y => y + 1);
        return 0;
      }
      return prev + 1;
    });
  };

  // Close when clicking outside (mousedown to catch early)
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Single-open coordination (other datefields dispatch this)
  useEffect(() => {
    const closeIfAnotherOpened = () => {
      if (isOpen) setIsOpen(false);
    };
    window.addEventListener("datefield-open", closeIfAnotherOpened);
    return () => window.removeEventListener("datefield-open", closeIfAnotherOpened);
  }, [isOpen]);

  const toggleOpen = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!isOpen) {
      // notify other date fields to close first
      window.dispatchEvent(new Event("datefield-open"));
      const base = value || new Date();
      setCurrentMonth(base.getMonth());
      setCurrentYear(base.getFullYear());
    }
    setIsOpen(prev => !prev);
  };

  return (
    <div className={widthClass} ref={ref}>
      {label && (
        <label className='block text-sm font-semibold text-black mb-1'>
          {label} {required && <span className='text-red-500'>*</span>}
        </label>
      )}

      <div className='relative'>
        <div
          className={`flex items-center border px-3 pr-3 rounded text-sm bg-white cursor-pointer ${heightClass} ${
            error ? "border-red-500" : "border-gray-300"
          } hover:border-blue-400 focus-within:border-blue-500 transition-colors ${className}`}
          onClick={toggleOpen}>
          <span className='flex-grow'>{value ? formatDate(value) : placeholder}</span>

          {showClearButton && value && (
            <button
              type='button'
              onClick={handleClear}
              className='ml-1 flex items-center justify-center rounded-full bg-gray-500 hover:bg-gray-700 text-white p-[2px]'
              aria-label='Clear date'>
              <XIcon size={12} />
            </button>
          )}
        </div>

        {isOpen && (
          <div
            role='dialog'
            aria-modal='false'
            className='absolute mt-1 bg-white border border-gray-200 rounded-md shadow-lg px-2 py-1 z-50'
            onClick={e => e.stopPropagation()}>
            <div className='flex justify-between items-center mb-2'>
              <button type='button' onClick={prevMonth} className='p-1 hover:bg-gray-100 rounded' aria-label='Previous month'>
                <ChevronLeftCircle size={14} />
              </button>

              <span className='font-semibold text-sm'>
                {new Date(currentYear, currentMonth).toLocaleString("default", {
                  month: "long",
                  year: "numeric",
                })}
              </span>

              <button type='button' onClick={nextMonth} className='p-1 hover:bg-gray-100 rounded' aria-label='Next month'>
                <ChevronRightCircle size={14} />
              </button>
            </div>

            <div className='grid grid-cols-7 text-center text-xs'>
              {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(d => (
                <div key={d} className='font-semibold p-1'>
                  {d}
                </div>
              ))}
            </div>

            <div className='grid grid-cols-7 text-center text-sm'>
              {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                <div key={`empty-${i}`} />
              ))}

              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const dateObj = new Date(currentYear, currentMonth, day);
                const isSelected = value && value.toDateString() === dateObj.toDateString();
                const isDisabled = (minDate && dateObj < minDate) || (maxDate && dateObj > maxDate);

                return (
                  <button
                    key={day}
                    type='button'
                    disabled={isDisabled}
                    onClick={e => handleSelectDate(e, day)}
                    className={`px-[6px] py-1 rounded hover:bg-gray-100 ${isSelected ? "bg-blue-500 text-white" : ""} ${
                      isDisabled ? "text-gray-300 cursor-not-allowed" : ""
                    }`}
                    aria-pressed={isSelected as boolean}>
                    {day}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {error && <p className='text-red-500 text-xs mt-1'>{error}</p>}
    </div>
  );
};

export default DateField;
