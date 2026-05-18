import { forwardRef, useId, useState, useEffect, useCallback, useMemo, useRef, KeyboardEvent } from "react";
import { ChevronDown, X } from "lucide-react";
import { cn } from "../../../utils/cn";

interface Option {
  value: string;
  label: string;
}

interface SelectProps {
  data: Option[];
  label?: string;
  placeholder?: string;
  value?: string | string[];
  onChange?: (value: string | string[]) => void;
  disabled?: boolean;
  searchable?: boolean;
  clearable?: boolean;
  error?: string;
  className?: string;
  multiple?: boolean;
}

const BasicSelect = forwardRef<HTMLDivElement, SelectProps>(
  (
    {
      data,
      label,
      placeholder = "Select an option",
      value,
      onChange,
      disabled = false,
      searchable = false,
      clearable = false,
      error,
      className,
      multiple = false,
      ...props
    },
    ref,
  ) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [focusedIndex, setFocusedIndex] = useState(-1);
    const [announcements, setAnnouncements] = useState("");
    const [previousFocus, setPreviousFocus] = useState<HTMLElement | null>(null);

    const id = useId();
    const listboxRef = useRef<HTMLDivElement>(null);
    const comboboxRef = useRef<HTMLDivElement>(null);

    // Handle single vs multiple values
    const selectedValues = useMemo(() => (multiple ? (value as string[]) || [] : [value as string]), [multiple, value]);

    const selectedOptions = useMemo(() => data.filter(option => selectedValues.includes(option.value)), [data, selectedValues]);

    const filteredOptions = useMemo(() => data.filter(option => option.label.toLowerCase().includes(searchQuery.toLowerCase())), [data, searchQuery]);

    // Focus management
    useEffect(() => {
      if (isOpen) {
        setPreviousFocus(document.activeElement as HTMLElement);
        comboboxRef.current?.focus();
      } else {
        previousFocus?.focus();
      }
    }, [isOpen, previousFocus]);

    // Screen reader announcements
    useEffect(() => {
      if (!isOpen) return;

      if (filteredOptions.length === 0) {
        setAnnouncements("No options found");
      } else {
        setAnnouncements(`${filteredOptions.length} options available`);
      }
    }, [filteredOptions.length, isOpen]);

    // Close dropdown when clicking outside
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (listboxRef.current && !listboxRef.current.contains(event.target as Node) && !comboboxRef.current?.contains(event.target as Node)) {
          setIsOpen(false);
          setFocusedIndex(-1);
        }
      };

      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleSelect = useCallback(
      (option: Option) => {
        if (multiple) {
          const newValues = selectedValues.includes(option.value) ? selectedValues.filter(v => v !== option.value) : [...selectedValues, option.value];
          onChange?.(newValues);
          setAnnouncements(selectedValues.includes(option.value) ? `${option.label} removed` : `${option.label} selected`);
        } else {
          onChange?.(option.value);
          setAnnouncements(`${option.label} selected`);
          setIsOpen(false);
        }
        setSearchQuery("");
      },
      [multiple, selectedValues, onChange],
    );

    const handleClear = useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation();
        if (disabled) return;

        onChange?.(multiple ? [] : "");
        setSearchQuery("");
        setAnnouncements("Selection cleared");
      },
      [disabled, multiple, onChange],
    );

    const typeAheadSearch = useCallback(
      (char: string) => {
        const lowerChar = char.toLowerCase();
        const index = filteredOptions.findIndex((option, currentIndex) => currentIndex > focusedIndex && option.label.toLowerCase().startsWith(lowerChar));

        if (index !== -1) {
          setFocusedIndex(index);
        }
      },
      [filteredOptions, focusedIndex],
    );

    // Keyboard accessibility
    const handleKeyDown = useCallback(
      (e: KeyboardEvent<HTMLDivElement>) => {
        if (disabled) return;

        // Handle single character key presses for type-ahead
        if (e.key.length === 1 && /[a-zA-Z0-9]/.test(e.key)) {
          typeAheadSearch(e.key);
          return;
        }

        switch (e.key) {
          case "ArrowDown":
            e.preventDefault();
            setIsOpen(true);
            setFocusedIndex(prev => (prev < filteredOptions.length - 1 ? prev + 1 : 0));
            break;

          case "ArrowUp":
            e.preventDefault();
            setIsOpen(true);
            setFocusedIndex(prev => (prev > 0 ? prev - 1 : filteredOptions.length - 1));
            break;

          case "Home":
            e.preventDefault();
            if (isOpen) {
              setFocusedIndex(0);
            }
            break;

          case "End":
            e.preventDefault();
            if (isOpen) {
              setFocusedIndex(filteredOptions.length - 1);
            }
            break;

          case "Enter":
          case " ":
            e.preventDefault();
            if (isOpen && focusedIndex >= 0) {
              const focusedOption = filteredOptions[focusedIndex];
              if (!multiple && selectedValues.includes(focusedOption.value)) {
                onChange?.(""); // Deselect the option
                setIsOpen(false);
              } else {
                handleSelect(focusedOption);
              }
            } else {
              setIsOpen(true);
            }
            break;

          case "Escape":
            e.preventDefault();
            setIsOpen(false);
            setFocusedIndex(-1);
            break;

          case "Tab":
            if (isOpen) {
              e.preventDefault();
              setIsOpen(false);
              setFocusedIndex(-1);
            }
            break;
        }
      },
      [disabled, filteredOptions, selectedValues, multiple, onChange, focusedIndex, handleSelect, isOpen, typeAheadSearch],
    );

    return (
      <div ref={ref} className='relative w-full min-w-[200px]'>
        {label && (
          <label htmlFor={`${id}-input`} className='block mb-2 text-md font-medium text-gray-700'>
            {label}
          </label>
        )}

        <div
          ref={comboboxRef}
          role='combobox'
          aria-expanded={isOpen}
          aria-controls={`${id}-listbox`}
          aria-haspopup='listbox'
          aria-owns={`${id}-listbox`}
          aria-activedescendant={focusedIndex >= 0 ? `${id}-option-${focusedIndex}` : undefined}
          aria-multiselectable={multiple}
          aria-invalid={!!error}
          tabIndex={disabled ? -1 : 0}
          onClick={() => !disabled && setIsOpen(!isOpen)}
          onKeyDown={handleKeyDown}
          className={cn(
            "relative w-full m-1 cursor-pointer rounded border border-gray-300 bg-white px-2 shadow-sm text-sm",
            "focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent",
            disabled && "cursor-not-allowed bg-gray-50 opacity-50",
            error && "border-red-500",
            className,
          )}>
          <div className='flex items-center justify-between h-7'>
            {searchable && isOpen ? (
              <input
                {...props}
                id={`${id}-input`}
                type='text'
                className='w-full p-0 border-none focus:outline-none focus:ring-0'
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                onClick={e => e.stopPropagation()}
                placeholder={placeholder}
                aria-label='Search options'
              />
            ) : (
              <div className='flex flex-wrap gap-1'>
                {selectedOptions.length > 0 ? (
                  multiple ? (
                    selectedOptions.map(option => (
                      <span key={option.value} className='inline-flex items-center gap-1 px-2 text-sm text-white rounded-md bg-truboard-primary'>
                        {option.label}
                        <X
                          className='cursor-pointer size-3'
                          onClick={e => {
                            e.stopPropagation();
                            handleSelect(option);
                          }}
                          aria-label={`Remove ${option.label}`}
                        />
                      </span>
                    ))
                  ) : (
                    <span>{selectedOptions[0].label}</span>
                  )
                ) : (
                  <span className='text-gray-400'>{placeholder}</span>
                )}
              </div>
            )}

            <div className='flex items-center gap-2'>
              {clearable && selectedValues.length > 0 && (
                <button
                  type='button'
                  className='focus:outline-none focus:ring-1 focus:ring-slate-500 focus:ring-opacity-50'
                  disabled={disabled}
                  aria-label='Clear selection'
                  onClick={handleClear}>
                  <X className='w-4 h-4 text-gray-400 hover:text-gray-600' />
                </button>
              )}
              <ChevronDown className={cn("h-4 w-4 text-gray-400 transition-transform", isOpen && "rotate-180")} />
            </div>
          </div>
        </div>

        {/* Announcements for screen readers */}
        <div className='sr-only' role='status' aria-live='polite'>
          {announcements}
        </div>

        {/* Options Listbox */}
        {isOpen && (
          <div
            ref={listboxRef}
            className='absolute z-[60] w-full mt-1 overflow-auto bg-white border border-gray-300 rounded-md shadow-lg max-h-60 focus:outline-none'
            id={`${id}-listbox`}
            role='listbox'
            aria-label={`${label || "Select"} options`}>
            <ul className='p-0'>
              {filteredOptions.map((option, index) => {
                const isSelected = selectedValues.includes(option.value);
                return (
                  <li
                    key={option.value}
                    id={`${id}-option-${index}`}
                    role='option'
                    aria-selected={isSelected}
                    tabIndex={-1}
                    onClick={() => handleSelect(option)}
                    className={cn(
                      "cursor-pointer px-2 py-1 text-sm focus:outline-none",
                      multiple
                        ? isSelected
                          ? "bg-truboard-primary text-white"
                          : "hover:truboard-primary-900"
                        : cn(!isSelected && "hover:bg-gray-100", isSelected && "bg-truboard-primary hover:bg-truboard-primary-900 text-white"),
                      focusedIndex === index && "ring-2 ring-slate-500 ring-opacity-50",
                    )}>
                    {option.label}
                  </li>
                );
              })}
              {filteredOptions.length === 0 && <li className='px-3 py-2 text-gray-500'>No options found</li>}
            </ul>
          </div>
        )}

        {/* Error message */}
        {error && (
          <p className='leading-tight text-xs font-medium text-red-500 mt-1' role='alert'>
            {error}
          </p>
        )}
      </div>
    );
  },
);

BasicSelect.displayName = "BasicSelect";

export default BasicSelect;
