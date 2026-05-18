import { ChevronDown, X } from "lucide-react";
import { forwardRef, KeyboardEvent, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { cn } from "../../../utils/cn";
import { ALL_VALUE } from "../../../utils/constants";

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
  size?: "xs" | "sm" | "md" | "lg";
  disabled?: boolean;
  searchable?: boolean;
  clearable?: boolean;
  error?: string;
  className?: string;
  multiple?: boolean;
  showLabelInsteadOfSelectedItem?: boolean;
  applyOnSelect?: boolean;
}

const Select = forwardRef<HTMLDivElement, SelectProps>(
  (
    {
      data,
      label,
      placeholder = "Select an option",
      value,
      onChange,
      size = "xs",
      disabled = false,
      searchable = false,
      clearable = false,
      error,
      className,
      multiple = false,
      showLabelInsteadOfSelectedItem = false,
      applyOnSelect,
      ...props
    },
    ref,
  ) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [focusedIndex, setFocusedIndex] = useState(-1);
    const [announcements, setAnnouncements] = useState("");
    const [previousFocus, setPreviousFocus] = useState<HTMLElement | null>(null);
    const [tempSelectedValues, setTempSelectedValues] = useState<string[]>([]);

    const id = useId();
    const listboxRef = useRef<HTMLDivElement>(null);
    const comboboxRef = useRef<HTMLDivElement>(null);
    const optionsListRef = useRef<HTMLUListElement>(null);

    const hasAllOption = useMemo(() => multiple && data.some(o => o.value === ALL_VALUE), [multiple, data]);
    const allOptionValues = useMemo(() => data.map(o => o.value), [data]);
    const allValuesExceptAll = useMemo(() => allOptionValues.filter(v => v !== ALL_VALUE), [allOptionValues]);

    useEffect(() => {
      const arr = multiple ? (value as string[]) || [] : value ? [value as string] : [];
      setTempSelectedValues(arr);
    }, [value, multiple]);

    const resetTempStateToCommittedValue = useCallback(() => {
      const arr = multiple ? (value as string[]) || [] : value ? [value as string] : [];
      setTempSelectedValues(arr);
      setSearchQuery("");
      setFocusedIndex(-1);
    }, [value, multiple]);

    const committedSelectedValues = useMemo(() => (multiple ? (value as string[]) || [] : value ? [value as string] : []), [multiple, value]);
    const committedSelectedOptions = useMemo(() => data.filter(o => committedSelectedValues.includes(o.value)), [data, committedSelectedValues]);
    const filteredOptions = useMemo(() => data.filter(o => o.label.toLowerCase().includes(searchQuery.toLowerCase())), [data, searchQuery]);

    useEffect(() => {
      if (isOpen) {
        setPreviousFocus(document.activeElement as HTMLElement);
        if (searchable) comboboxRef.current?.querySelector("input")?.focus();
        else comboboxRef.current?.focus();
      } else {
        if (comboboxRef.current?.contains(document.activeElement)) previousFocus?.focus();
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, searchable]);

    useEffect(() => {
      if (!isOpen) return;
      if (focusedIndex >= 0 && filteredOptions[focusedIndex]) {
        const o = filteredOptions[focusedIndex];
        setAnnouncements(`${o.label}, ${tempSelectedValues.includes(o.value) ? "selected" : "not selected"}`);
      } else if (filteredOptions.length === 0) {
        setAnnouncements("No options found");
      } else {
        setAnnouncements(`${filteredOptions.length} options available.`);
      }
    }, [filteredOptions, focusedIndex, isOpen, tempSelectedValues]);

    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (!comboboxRef.current?.contains(event.target as Node) && !listboxRef.current?.contains(event.target as Node)) {
          if (isOpen) {
            resetTempStateToCommittedValue();
            setIsOpen(false);
          }
        }
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [isOpen, resetTempStateToCommittedValue]);

    const handleTempSelect = useCallback(
      (option: Option) => {
        const currentValue = option.value;
        // let announcement = "";

        setTempSelectedValues(prev => {
          let nextState: string[];

          if (multiple && hasAllOption && currentValue === ALL_VALUE) {
            nextState = prev.includes(ALL_VALUE) ? [] : allOptionValues;
            setAnnouncements(nextState.length ? "All options selected" : "All options deselected");
          } else if (multiple && hasAllOption) {
            const isSelected = prev.includes(currentValue);
            let next = isSelected ? prev.filter(v => v !== currentValue) : [...prev, currentValue];
            if (isSelected) next = next.filter(v => v !== ALL_VALUE);
            else if (allValuesExceptAll.every(v => next.includes(v)) && !next.includes(ALL_VALUE)) next = [...next, ALL_VALUE];
            nextState = next;
            setAnnouncements(`${option.label} ${isSelected ? "deselected" : "selected"}`);
          } else if (multiple) {
            const isSelected = prev.includes(currentValue);
            nextState = isSelected ? prev.filter(v => v !== currentValue) : [...prev, currentValue];
            setAnnouncements(`${option.label} ${isSelected ? "deselected" : "selected"}`);
          } else {
            nextState = [currentValue];
            setAnnouncements(`${option.label} selected`);
          }

          if (applyOnSelect) {
            onChange?.(multiple ? nextState : (nextState[0] ?? ""));
            setTempSelectedValues(nextState);
            setIsOpen(false);
          }
          return nextState;
        });
        if (!multiple && !applyOnSelect) comboboxRef.current?.focus();
      },
      [multiple, hasAllOption, allOptionValues, allValuesExceptAll, applyOnSelect, onChange],
    );

    const handleApply = useCallback(
      (e?: React.MouseEvent | KeyboardEvent) => {
        e?.stopPropagation();
        e?.preventDefault();
        if (tempSelectedValues.length === 0) {
          toast.error("Please select at least one option");
          return;
        }
        onChange?.(multiple ? tempSelectedValues : (tempSelectedValues[0] ?? ""));
        setIsOpen(false);
      },
      [multiple, tempSelectedValues, onChange],
    );

    const handleClear = useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation();
        if (disabled) return;
        onChange?.(multiple ? [] : "");
        setTempSelectedValues([]);
        setSearchQuery("");
        setAnnouncements("Selection cleared");
        setIsOpen(false);
        comboboxRef.current?.focus();
      },
      [disabled, multiple, onChange],
    );

    const typeAheadSearch = useCallback(
      (char: string) => {
        if (!isOpen) setIsOpen(true);
        const lower = char.toLowerCase();
        let start = focusedIndex >= 0 ? focusedIndex + 1 : 0;
        if (start >= filteredOptions.length) start = 0;
        let idx = filteredOptions.findIndex((o, i) => i >= start && o.label.toLowerCase().startsWith(lower));
        if (idx === -1 && start > 0) idx = filteredOptions.findIndex((o, i) => i < start && o.label.toLowerCase().startsWith(lower));
        if (idx !== -1) {
          setFocusedIndex(idx);
          optionsListRef.current?.children[idx]?.scrollIntoView({ block: "nearest" });
        }
      },
      [filteredOptions, focusedIndex, isOpen],
    );

    const handleKeyDown = useCallback(
      (e: KeyboardEvent<HTMLDivElement>) => {
        if (disabled) return;
        if (
          searchable &&
          isOpen &&
          e.target instanceof HTMLInputElement &&
          !["ArrowDown", "ArrowUp", "Enter", "Escape", "Tab", " ", "Home", "End"].includes(e.key)
        )
          return;
        if (!searchable || !(e.target instanceof HTMLInputElement)) {
          if (e.key.length === 1 && /\S/.test(e.key) && !e.altKey && !e.ctrlKey && !e.metaKey) {
            typeAheadSearch(e.key);
            e.preventDefault();
            return;
          }
        }
        switch (e.key) {
          case "ArrowDown":
            e.preventDefault();
            if (!isOpen) {
              setIsOpen(true);
              setFocusedIndex(0);
            } else
              setFocusedIndex(prev => {
                const n = prev < filteredOptions.length - 1 ? prev + 1 : 0;
                optionsListRef.current?.children[n]?.scrollIntoView({ block: "nearest" });
                return n;
              });
            break;
          case "ArrowUp":
            e.preventDefault();
            if (!isOpen) {
              setIsOpen(true);
              setFocusedIndex(filteredOptions.length - 1);
            } else
              setFocusedIndex(prev => {
                const n = prev > 0 ? prev - 1 : filteredOptions.length - 1;
                optionsListRef.current?.children[n]?.scrollIntoView({ block: "nearest" });
                return n;
              });
            break;
          case "Home":
            e.preventDefault();
            if (isOpen && filteredOptions.length > 0) {
              setFocusedIndex(0);
              optionsListRef.current?.children[0]?.scrollIntoView({ block: "nearest" });
            }
            break;
          case "End":
            e.preventDefault();
            if (isOpen && filteredOptions.length > 0) {
              const l = filteredOptions.length - 1;
              setFocusedIndex(l);
              optionsListRef.current?.children[l]?.scrollIntoView({ block: "nearest" });
            }
            break;
          case "Enter":
          case " ":
            e.preventDefault();
            if (isOpen) {
              if (focusedIndex >= 0 && focusedIndex < filteredOptions.length) handleTempSelect(filteredOptions[focusedIndex]);
              else if (e.key === "Enter") {
                const btn = listboxRef.current?.querySelector('button[aria-label="Apply selection"]');
                if (document.activeElement !== btn) handleApply(e);
              }
            } else {
              setIsOpen(true);
              setFocusedIndex(0);
            }
            break;
          case "Escape":
            e.preventDefault();
            if (isOpen) {
              resetTempStateToCommittedValue();
              setIsOpen(false);
            }
            break;
          case "Tab":
            if (isOpen)
              setTimeout(() => {
                if (!listboxRef.current?.contains(document.activeElement)) {
                  resetTempStateToCommittedValue();
                  setIsOpen(false);
                }
              }, 0);
            break;
        }
      },
      [disabled, isOpen, searchable, filteredOptions, focusedIndex, handleTempSelect, handleApply, resetTempStateToCommittedValue, typeAheadSearch],
    );

    // ----- Size maps -----
    const triggerSizeStyles: Record<string, string> = {
      xs: "h-7 px-2 text-xs gap-1.5",
      sm: "h-8 px-2.5 text-sm gap-1.5",
      md: "h-9 px-3 text-sm gap-2",
      lg: "h-10 px-3.5 text-base gap-2",
    };
    const optionSizeStyles: Record<string, string> = {
      xs: "px-2.5 py-1.5 text-xs",
      sm: "px-3 py-1.5 text-sm",
      md: "px-3 py-2 text-sm",
      lg: "px-3.5 py-2 text-base",
    };
    const controlSizeStyles: Record<string, string> = {
      xs: "w-3.5 h-3.5",
      sm: "w-3.5 h-3.5",
      md: "w-4 h-4",
      lg: "w-4 h-4",
    };
    const chevronSizeStyles: Record<string, string> = {
      xs: "w-3.5 h-3.5",
      sm: "w-3.5 h-3.5",
      md: "w-4 h-4",
      lg: "w-4 h-4",
    };

    // When caller passes className (e.g. custom background/text), skip default visual styles
    // so the external classes win — but always keep structural layout classes.
    const hasCustomClass = Boolean(className);

    const defaultTriggerVisual = cn(
      "rounded-md border bg-white border-gray-200",
      !disabled && !isOpen && "hover:border-gray-300",
      isOpen && "border-truboard-primary ring-2 ring-truboard-primary/15",
      error && "border-red-400",
    );

    // Text colors — fall back to inherit when custom class overrides
    const valueTextClass = hasCustomClass ? "" : "text-gray-800";
    const placeholderTextClass = hasCustomClass ? "opacity-60" : "text-gray-400";

    const SelectTextContent = () => {
      if (showLabelInsteadOfSelectedItem && label) return <span className={valueTextClass}>{label}</span>;

      if (committedSelectedOptions.length > 0) {
        if (multiple) {
          const allSelected =
            committedSelectedValues.includes(ALL_VALUE) || (hasAllOption && allValuesExceptAll.every(v => committedSelectedValues.includes(v)));
          if (allSelected && hasAllOption)
            return <span className={cn(valueTextClass, "font-medium")}>{data.find(o => o.value === ALL_VALUE)?.label ?? "All"}</span>;
          if (committedSelectedOptions.length === 1) return <span className={valueTextClass}>{committedSelectedOptions[0].label}</span>;
          return (
            <span className={cn("inline-flex items-center gap-1", valueTextClass)}>
              {committedSelectedOptions[0].label}
              <span className='inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-black/10 text-[10px] font-semibold leading-none'>
                +{committedSelectedOptions.length - 1}
              </span>
            </span>
          );
        }
        return <span className={valueTextClass}>{committedSelectedOptions[0].label}</span>;
      }
      return <span className={placeholderTextClass}>{placeholder}</span>;
    };

    return (
      <div ref={ref} className='relative w-full'>
        {/* Label */}
        {label && !showLabelInsteadOfSelectedItem && (
          <label
            onClick={() => comboboxRef.current?.focus()}
            className='block mb-1 text-xs font-semibold text-gray-500 tracking-wide cursor-pointer select-none'>
            {label}
          </label>
        )}

        {/* Combobox Trigger */}
        <div
          ref={comboboxRef}
          id={`${id}-combobox`}
          role='combobox'
          aria-expanded={isOpen}
          aria-controls={`${id}-listbox`}
          aria-haspopup='listbox'
          aria-owns={`${id}-listbox`}
          aria-activedescendant={focusedIndex >= 0 ? `${id}-option-${focusedIndex}` : undefined}
          aria-invalid={!!error}
          tabIndex={disabled ? -1 : 0}
          onClick={() => {
            if (!disabled) {
              const was = isOpen;
              setIsOpen(!was);
              if (was) resetTempStateToCommittedValue();
            }
          }}
          onKeyDown={handleKeyDown}
          className={cn(
            // Structural — always present
            "relative w-full flex items-center transition-all duration-150 select-none border border-gray-300 rounded",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-truboard-primary/30",
            disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
            triggerSizeStyles[size],
            // Default visuals — skipped when className overrides them
            !hasCustomClass && defaultTriggerVisual,
            // Caller className always wins (applied last)
            className,
          )}>
          {searchable && isOpen ? (
            <input
              {...props}
              id={`${id}-input`}
              type='text'
              className='flex-grow min-w-0 bg-transparent border p-0 text-sm placeholder-gray-400 focus:outline-none focus:ring-0'
              value={searchQuery}
              onChange={e => {
                setSearchQuery(e.target.value);
                setFocusedIndex(-1);
              }}
              onClick={e => e.stopPropagation()}
              placeholder={placeholder}
              aria-label={label || placeholder || "Search options"}
              aria-autocomplete='list'
              aria-controls={`${id}-listbox`}
              autoComplete='off'
            />
          ) : (
            <div className='flex-grow min-w-0 truncate leading-none'>
              <SelectTextContent />
            </div>
          )}

          <div className='flex items-center flex-shrink-0 gap-1 ml-auto pl-1'>
            {clearable && committedSelectedValues.length > 0 && (
              <button
                type='button'
                className='flex items-center justify-center rounded p-0.5 opacity-60 hover:opacity-100 transition-opacity duration-100 focus:outline-none'
                disabled={disabled}
                aria-label='Clear selection'
                onClick={handleClear}>
                <X className={chevronSizeStyles[size]} />
              </button>
            )}
            <ChevronDown
              className={cn(
                "flex-shrink-0 transition-transform duration-200",
                chevronSizeStyles[size],
                isOpen && "rotate-180",
                // Only set explicit color when no custom class — caller controls it otherwise
                !hasCustomClass && (isOpen ? "text-truboard-primary" : "text-gray-400"),
              )}
              aria-hidden='true'
            />
          </div>
        </div>

        <div className='sr-only' role='status' aria-live='polite'>
          {announcements}
        </div>

        {/* Options Listbox */}
        {isOpen && (
          <div
            ref={listboxRef}
            id={`${id}-listbox`}
            tabIndex={-1}
            className='absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg shadow-gray-200/60 focus:outline-none overflow-hidden'
            style={{ maxHeight: "264px" }}>
            <ul
              ref={optionsListRef}
              role='listbox'
              aria-label={`${label || "Select"} options`}
              aria-multiselectable={multiple}
              tabIndex={-1}
              className='py-1 overflow-y-auto overflow-x-hidden'
              style={{ maxHeight: applyOnSelect ? "264px" : "calc(264px - 49px)" }}>
              {filteredOptions.map((option, index) => {
                const isSelected = tempSelectedValues.includes(option.value);
                const isFocused = focusedIndex === index;
                const isChecked = option.value === ALL_VALUE && hasAllOption ? tempSelectedValues.includes(ALL_VALUE) : isSelected;

                return (
                  <li
                    key={option.value}
                    id={`${id}-option-${index}`}
                    role='option'
                    aria-selected={isSelected}
                    title={option.label}
                    onClick={e => {
                      e.stopPropagation();
                      handleTempSelect(option);
                      setFocusedIndex(index);
                    }}
                    onMouseEnter={() => setFocusedIndex(index)}
                    className={cn(
                      "relative flex items-center gap-2.5 cursor-pointer select-none transition-colors duration-75",
                      optionSizeStyles[size],
                      isFocused ? "bg-gray-50" : "hover:bg-gray-50",
                    )}>
                    {/* Checkbox / Radio control */}
                    <span className='flex-shrink-0 flex items-center'>
                      {multiple ? (
                        <span
                          className={cn(
                            controlSizeStyles[size],
                            "rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors duration-100",
                            isChecked ? "bg-truboard-primary border-truboard-primary" : "border-gray-400 bg-white",
                          )}
                          aria-hidden='true'>
                          {isChecked && (
                            <svg viewBox='0 0 10 8' fill='none' className='w-[7px] h-[7px]'>
                              <path d='M1 4l2.5 2.5L9 1' stroke='white' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round' />
                            </svg>
                          )}
                        </span>
                      ) : (
                        // Radio — outer ring + inner filled dot, matching reference image
                        <span
                          className={cn(
                            controlSizeStyles[size],
                            "rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors duration-100",
                            isSelected ? "border-truboard-primary" : "border-gray-400 bg-white",
                          )}
                          aria-hidden='true'>
                          {isSelected && <span className='w-[40%] h-[40%] rounded-full bg-truboard-primary' />}
                        </span>
                      )}
                    </span>

                    {/* Option label — plain text, no brand color shift on selection */}
                    <span className='block truncate leading-none text-gray-700'>{option.label}</span>
                  </li>
                );
              })}

              {filteredOptions.length === 0 && (
                <li className={cn("flex items-center justify-center text-gray-400 italic", optionSizeStyles[size])}>
                  {searchQuery ? "No matches found" : "No options available"}
                </li>
              )}
            </ul>

            {!applyOnSelect && (
              <div className='sticky bottom-0 p-1.5 bg-white border-t border-gray-100'>
                <button
                  type='button'
                  onClick={handleApply}
                  disabled={disabled}
                  aria-label='Apply selection'
                  className={cn(
                    "w-full px-3 py-1.5 text-xs font-semibold text-white rounded transition-all duration-150",
                    "bg-truboard-primary hover:bg-truboard-primary-900 active:scale-[0.99]",
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-truboard-primary",
                    "disabled:opacity-50 disabled:cursor-not-allowed",
                  )}>
                  Apply
                </button>
              </div>
            )}
          </div>
        )}

        {error && (
          <p className='mt-1 text-xs text-red-500' role='alert' id={`${id}-error`}>
            {error}
          </p>
        )}
      </div>
    );
  },
);

Select.displayName = "Select";

export default Select;
