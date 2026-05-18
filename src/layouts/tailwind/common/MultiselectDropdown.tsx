import { X, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "../../../utils/cn";

type MultiSelectDropdownProps = {
  label?: string;
  placeholder?: string;
  options?: string[];
  groups?: { groupName: string; items: { label: string; count?: number }[] }[];
  selected: string[];
  setSelected: (val: string[]) => void;
  singleSelect?: boolean;
  size?: "xs" | "sm" | "md" | "lg";
  disabled?: boolean;
  clearable?: boolean;
  searchable?: boolean;
  showSelectAll?: boolean;
  error?: string;
  className?: string;
};

export const MultiSelectDropdown = ({
  label,
  placeholder = "Select options",
  options,
  groups,
  selected,
  setSelected,
  singleSelect = false,
  size = "xs",
  disabled = false,
  clearable = true,
  searchable = false,
  showSelectAll = true,
  error,
  className,
}: MultiSelectDropdownProps) => {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const allAvailable = groups ? groups.flatMap(g => g.items.map(i => i.label)) : options || [];
  const isAllSelected = allAvailable.length > 0 && allAvailable.every(l => selected.includes(l));

  // Filter options based on search
  const filteredOptions = searchQuery ? options?.filter(opt => opt.toLowerCase().includes(searchQuery.toLowerCase())) : options;

  const filteredGroups = searchQuery
    ? groups
        ?.map(g => ({
          ...g,
          items: g.items.filter(item => item.label.toLowerCase().includes(searchQuery.toLowerCase())),
        }))
        .filter(g => g.items.length > 0)
    : groups;

  const toggleItem = (itemLabel: string) => {
    if (disabled) return;
    if (singleSelect) {
      setSelected(selected.includes(itemLabel) ? [] : [itemLabel]);
      setOpen(false);
    } else {
      setSelected(selected.includes(itemLabel) ? selected.filter(i => i !== itemLabel) : [...selected, itemLabel]);
    }
  };

  const toggleGroup = (groupLabels: string[]) => {
    if (disabled) return;
    const groupActive = groupLabels.every(l => selected.includes(l));
    setSelected(groupActive ? selected.filter(l => !groupLabels.includes(l)) : Array.from(new Set([...selected, ...groupLabels])));
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled) return;
    setSelected([]);
    setSearchQuery("");
  };

  useEffect(() => {
    const clickOut = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setSearchQuery("");
      }
    };
    document.addEventListener("mousedown", clickOut);
    return () => document.removeEventListener("mousedown", clickOut);
  }, []);

  useEffect(() => {
    if (open && searchable && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open, searchable]);

  // Size maps matching Select component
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

  const chevronSizeStyles: Record<string, string> = {
    xs: "w-3.5 h-3.5",
    sm: "w-3.5 h-3.5",
    md: "w-4 h-4",
    lg: "w-4 h-4",
  };

  const hasCustomClass = Boolean(className);

  const defaultTriggerVisual = cn(
    "rounded-md border bg-white border-gray-200",
    !disabled && !open && "hover:border-gray-300",
    open && "border-truboard-primary ring-2 ring-truboard-primary/15",
    error && "border-red-400",
  );

  const valueTextClass = hasCustomClass ? "" : "text-gray-800";
  const placeholderTextClass = hasCustomClass ? "opacity-60" : "text-gray-400";

  return (
    <div className='relative w-full' ref={ref}>
      {/* Label */}
      {label && (
        <label onClick={() => !disabled && setOpen(!open)} className='block mb-1 text-xs font-semibold text-gray-500 tracking-wide cursor-pointer select-none'>
          {label}
        </label>
      )}

      {/* Trigger Area */}
      <div
        onClick={() => !disabled && setOpen(!open)}
        className={cn(
          "relative w-full flex items-center transition-all duration-150 select-none border rounded",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-truboard-primary/30",
          disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
          triggerSizeStyles[size],
          !hasCustomClass && defaultTriggerVisual,
          className,
        )}>
        {searchable && open ? (
          <input
            ref={inputRef}
            type='text'
            className='flex-grow min-w-0 bg-transparent border-0 p-0 text-sm placeholder-gray-400 focus:outline-none focus:ring-0'
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onClick={e => e.stopPropagation()}
            placeholder={placeholder}
            disabled={disabled}
          />
        ) : (
          <div className='flex-grow min-w-0 flex flex-wrap gap-1 items-center overflow-hidden'>
            {selected.length > 0 ? (
              selected.slice(0, 2).map(item => (
                <span
                  key={item}
                  className={cn(
                    "inline-flex items-center gap-1 bg-gray-100 border border-gray-300 rounded-md font-medium",
                    size === "xs" && "text-[11px] px-1.5 py-0.5",
                    size === "sm" && "text-xs px-2 py-0.5",
                    size === "md" && "text-xs px-2 py-1",
                    size === "lg" && "text-sm px-2.5 py-1",
                    valueTextClass,
                  )}>
                  {item}
                  <X
                    size={size === "xs" || size === "sm" ? 12 : 14}
                    className='hover:text-red-500 cursor-pointer flex-shrink-0'
                    onClick={e => {
                      e.stopPropagation();
                      toggleItem(item);
                    }}
                  />
                </span>
              ))
            ) : (
              <span className={cn("truncate leading-none", placeholderTextClass)}>{placeholder}</span>
            )}
            {selected.length > 2 && (
              <span
                className={cn(
                  "inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-black/10 text-[10px] font-semibold leading-none",
                  valueTextClass,
                )}>
                +{selected.length - 2}
              </span>
            )}
          </div>
        )}

        <div className='flex items-center flex-shrink-0 gap-1 ml-auto pl-1'>
          {clearable && selected.length > 0 && !disabled && (
            <button
              type='button'
              className='flex items-center justify-center rounded p-0.5 opacity-60 hover:opacity-100 transition-opacity duration-100 focus:outline-none'
              onClick={handleClear}>
              <X className={chevronSizeStyles[size]} />
            </button>
          )}
          <ChevronDown
            className={cn(
              "flex-shrink-0 transition-transform duration-200",
              chevronSizeStyles[size],
              open && "rotate-180",
              !hasCustomClass && (open ? "text-truboard-primary" : "text-gray-400"),
            )}
          />
        </div>
      </div>

      {/* Dropdown Menu */}
      {open && !disabled && (
        <div className='absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-md shadow-lg overflow-hidden'>
          {!singleSelect && showSelectAll && (
            <div
              onClick={() => setSelected(isAllSelected ? [] : allAvailable)}
              className={cn(
                "flex items-center gap-3 hover:bg-blue-50 cursor-pointer border-b border-gray-100 font-semibold transition-colors",
                optionSizeStyles[size],
              )}>
              <input type='checkbox' checked={isAllSelected} readOnly className='w-4 h-4 rounded border-gray-300 cursor-pointer accent-truboard-primary' />
              <span>Select all</span>
            </div>
          )}

          <div className='max-h-72 overflow-y-auto'>
            {filteredOptions?.map(opt => (
              <div
                key={opt}
                onClick={() => toggleItem(opt)}
                className={cn(
                  "flex items-center gap-3 cursor-pointer transition-colors",
                  selected.includes(opt) ? "bg-truboard-primary text-white" : "hover:bg-blue-50 text-gray-700",
                  optionSizeStyles[size],
                )}>
                <input
                  type={singleSelect ? "radio" : "checkbox"}
                  checked={selected.includes(opt)}
                  readOnly
                  className={cn(
                    "w-4 h-4 border-gray-300 cursor-pointer",
                    singleSelect ? "" : "rounded",
                    selected.includes(opt) ? "accent-white" : "accent-truboard-primary",
                  )}
                />
                <span className='font-medium'>{opt}</span>
              </div>
            ))}

            {filteredGroups?.map((group, index) => {
              const groupLabels = group.items.map(i => i.label);
              const groupActive = groupLabels.every(l => selected.includes(l));

              return (
                <div key={group.groupName} className={index !== filteredGroups.length - 1 ? "border-b border-gray-200" : ""}>
                  {/* Group Header */}
                  <div
                    onClick={() => toggleGroup(groupLabels)}
                    className={cn(
                      "flex justify-between items-center bg-gray-50 cursor-pointer border-y border-gray-100 first:border-t-0 transition-colors hover:bg-gray-100",
                      optionSizeStyles[size],
                    )}>
                    <div className='flex items-center gap-3'>
                      <input
                        type='checkbox'
                        checked={groupActive}
                        readOnly
                        className='w-4 h-4 rounded border-gray-300 cursor-pointer accent-truboard-primary'
                      />
                      <span className='font-semibold text-gray-700'>{group.groupName}</span>
                    </div>
                    <span
                      className={cn(
                        "font-semibold bg-white px-2 py-1 rounded border border-gray-200 text-gray-600",
                        size === "xs" && "text-[10px]",
                        size === "sm" && "text-xs",
                        size === "md" && "text-xs",
                        size === "lg" && "text-sm",
                      )}>
                      {group.items.length}
                    </span>
                  </div>

                  {/* Group Items */}
                  <div className='py-1'>
                    {group.items.map(item => {
                      const active = selected.includes(item.label);
                      return (
                        <div
                          key={item.label}
                          onClick={() => toggleItem(item.label)}
                          className={cn(
                            "flex justify-between items-center cursor-pointer transition-colors",
                            active ? "bg-truboard-primary text-white" : "hover:bg-blue-50 text-gray-700",
                            size === "xs" && "px-8 py-1.5 text-xs",
                            size === "sm" && "px-9 py-1.5 text-sm",
                            size === "md" && "px-10 py-2 text-sm",
                            size === "lg" && "px-11 py-2 text-base",
                          )}>
                          <div className='flex items-center gap-3'>
                            <input
                              type='checkbox'
                              checked={active}
                              readOnly
                              className={cn("w-4 h-4 rounded border-gray-300 cursor-pointer", active ? "accent-white" : "accent-truboard-primary")}
                            />
                            <span>{item.label}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* No results message */}
          {searchQuery && !filteredOptions?.length && !filteredGroups?.length && (
            <div className={cn("text-gray-500 text-center", optionSizeStyles[size])}>No results found</div>
          )}
        </div>
      )}

      {/* Error message */}
      {error && <div className='mt-1 text-xs text-red-500'>{error}</div>}
    </div>
  );
};
