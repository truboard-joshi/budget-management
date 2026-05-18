import { ChevronLeft, ChevronRight, Calendar, X } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";

interface DateFieldProps {
  label: string;
  value: Date | null;
  onChange: (date: Date | null) => void;
  minDate?: Date;
  maxDate?: Date;
  defaultDate?: Date;
  error?: string;
  required?: boolean;
  className?: string;
  widthClass?: string;
  heightClass?: string;
  placeholder?: string;
  dateFormat?: string;
  showClearButton?: boolean;
}

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const years = Array.from({ length: 11 }, (_, i) => new Date().getFullYear() - 5 + i);

const DateField: React.FC<DateFieldProps> = ({
  label,
  value,
  onChange,
  minDate,
  maxDate,
  defaultDate,
  error,
  required = false,
  className = "",
  widthClass = "w-full max-w-xs",
  heightClass = "h-8",
  placeholder = "Select date",
  showClearButton = true,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(value ? value.getMonth() : new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(value ? value.getFullYear() : new Date().getFullYear());
  const [showMonthDropdown, setShowMonthDropdown] = useState(false);
  const [showYearDropdown, setShowYearDropdown] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();

  const formatDate = (date: Date) =>
    date.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  const toggleOpen = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!isOpen) {
      const base = value || new Date();
      setCurrentMonth(base.getMonth());
      setCurrentYear(base.getFullYear());
    }
    setIsOpen(prev => !prev);
    setShowMonthDropdown(false);
    setShowYearDropdown(false);
  };

  const changeMonth = (offset: number) => {
    let newMonth = currentMonth + offset;
    let newYear = currentYear;

    if (newMonth > 11) {
      newMonth = 0;
      newYear++;
    } else if (newMonth < 0) {
      newMonth = 11;
      newYear--;
    }

    setCurrentMonth(newMonth);
    setCurrentYear(newYear);
  };

  const handleDateClick = (day: number) => {
    const selected = new Date(currentYear, currentMonth, day);
    onChange(selected);
    setIsOpen(false);
  };

  const renderDays = () => {
    const days = [];

    const startOffset = (firstDayOfMonth + 6) % 7; // start from Monday
    const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;
    const prevMonthDays = new Date(prevYear, prevMonth + 1, 0).getDate();

    const totalCells = Math.ceil((daysInMonth + startOffset) / 7) * 7;

    for (let i = 0; i < totalCells; i++) {
      const day = i - startOffset + 1;
      let displayDay = day;
      let date: Date;
      let isCurrentMonth = true;

      if (day <= 0) {
        // Previous month overflow
        displayDay = prevMonthDays + day;
        date = new Date(prevYear, prevMonth, displayDay);
        isCurrentMonth = false;
      } else if (day > daysInMonth) {
        // Next month overflow
        displayDay = day - daysInMonth;
        const nextMonth = currentMonth === 11 ? 0 : currentMonth + 1;
        const nextYear = currentMonth === 11 ? currentYear + 1 : currentYear;
        date = new Date(nextYear, nextMonth, displayDay);
        isCurrentMonth = false;
      } else {
        // Current month
        date = new Date(currentYear, currentMonth, displayDay);
      }

      const isSelected = value && date.toDateString() === value.toDateString();
      const disabled = !isCurrentMonth || (minDate && date < minDate) || (maxDate && date > maxDate);

      days.push(
        <button
          key={i}
          onClick={() => !disabled && handleDateClick(displayDay)}
          disabled={disabled}
          className={`m-px size-6 flex justify-center items-center text-sm rounded-md border-[1.5px] border-transparent
          ${isSelected ? "bg-truboard-primary text-white" : ""}
          ${!isCurrentMonth ? "text-gray-400 cursor-default" : "text-gray-800 hover:border-truboard-primary-700 hover:text-truboard-primary"}
          ${disabled ? "opacity-50 pointer-events-none" : ""}
        `}>
          {displayDay}
        </button>,
      );
    }
    return <div className='grid grid-cols-7 justify-items-center'>{days}</div>;
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
        setShowMonthDropdown(false);
        setShowYearDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className={`relative ${widthClass} ${className}`} ref={ref}>
      {label && (
        <label className='block text-sm font-medium text-gray-700 mb-1'>
          {label} {required && <span className='text-red-500'>*</span>}
        </label>
      )}

      <div className={`flex items-center justify-between px-2 border rounded ${heightClass} cursor-pointer bg-white`} onClick={toggleOpen}>
        <span className={`text-sm ${value ? "text-gray-900" : "text-gray-400"}`}>{value ? formatDate(value) : placeholder}</span>
        <div className='flex items-center gap-1'>
          {showClearButton && value && (
            <X
              onClick={e => {
                e.stopPropagation();
                onChange(defaultDate || new Date());
              }}
              className='text-gray-400 hover:text-gray-600 cursor-pointer size-4'
            />
          )}
          <Calendar className='text-gray-600 size-4' />
        </div>
      </div>

      {isOpen && (
        <div className='absolute mt-2 w-72 bg-white border border-gray-200 shadow-lg rounded p-2 z-50'>
          {/* Month and Year Header */}
          <div className='grid grid-cols-5 items-center gap-x-2 mx-1 pb-2'>
            {/* Prev */}
            <div className='col-span-1'>
              <button
                onClick={e => {
                  e.preventDefault();
                  e.stopPropagation();
                  changeMonth(-1);
                }}
                className='size-6 flex justify-center items-center text-gray-800 hover:bg-gray-100 rounded-full'>
                <ChevronLeft className='size-4' />
              </button>
            </div>

            {/* Month/Year Picker */}
            <div className='col-span-3 flex justify-center items-center gap-x-1 relative'>
              {/* Month */}
              <div className='relative'>
                <button
                  type='button'
                  onClick={e => {
                    e.stopPropagation();
                    setShowMonthDropdown(prev => !prev);
                    setShowYearDropdown(false);
                  }}
                  className='text-sm font-medium text-gray-800 hover:text-truboard-primary'>
                  {months[currentMonth]}
                </button>

                {showMonthDropdown && (
                  <div className='absolute top-full mt-1 w-32 bg-white border border-gray-200 rounded shadow z-10'>
                    {months.map((m, idx) => (
                      <div
                        key={m}
                        onClick={() => {
                          setCurrentMonth(idx);
                          setShowMonthDropdown(false);
                        }}
                        className={`p-1 text-sm cursor-pointer hover:bg-gray-100 ${
                          currentMonth === idx ? "text-truboard-primary font-medium" : "text-gray-700"
                        }`}>
                        {m}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <span className='text-gray-600'>/</span>

              {/* Year */}
              <div className='relative'>
                <button
                  type='button'
                  onClick={e => {
                    e.stopPropagation();
                    setShowYearDropdown(prev => !prev);
                    setShowMonthDropdown(false);
                  }}
                  className='text-sm font-medium text-gray-800 hover:text-truboard-primary '>
                  {currentYear}
                </button>

                {showYearDropdown && (
                  <div className='absolute top-full mt-1 w-20 bg-white border border-gray-200 rounded shadow z-10'>
                    {years.map(y => (
                      <div
                        key={y}
                        onClick={() => {
                          setCurrentYear(y);
                          setShowYearDropdown(false);
                        }}
                        className={`p-1 text-sm cursor-pointer hover:bg-gray-100 ${currentYear === y ? "text-truboard-primary font-medium" : "text-gray-700"}`}>
                        {y}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Next */}
            <div className='col-span-1 flex justify-end'>
              <button
                onClick={e => {
                  e.preventDefault();
                  e.stopPropagation();
                  changeMonth(1);
                }}
                className='size-6 flex justify-center items-center text-gray-800 hover:bg-gray-100 rounded-full'>
                <ChevronRight className='size-4' />
              </button>
            </div>
          </div>

          {/* Weekdays */}
          <div className='grid grid-cols-7 text-center text-xs text-gray-500 mb-1'>
            {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map(d => (
              <span key={d}>{d}</span>
            ))}
          </div>

          {/* Days */}
          {renderDays()}
        </div>
      )}

      {error && <p className='text-xs text-red-500 mt-1'>{error}</p>}
    </div>
  );
};

export default DateField;
