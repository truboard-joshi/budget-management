import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { X, Eye, EyeOff } from "lucide-react";
import Button from "./Button";
import Input from "./Input";

export interface LegendEntry {
  key: string;
  label: string;
  color: string;
}

export interface LegendDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (newState: Record<string, boolean>) => void; // apply buffered toggles
  entries: LegendEntry[];
  legendState: Record<string, boolean>; // true = hidden, false = visible
  triggerElementRef?: React.RefObject<HTMLElement>; // reference to the button/trigger element

  height?: string | number; // same height as GraphWrapper
  title?: string;
  placeHolder?: string;
  showColorBox?: boolean;
}

export const LegendDrawer: React.FC<LegendDrawerProps> = ({
  isOpen,
  onClose,
  onApply,
  entries,
  legendState,
  triggerElementRef,
  height = "335px",
  title,
  placeHolder = "Search legends...",
  showColorBox = true,
}) => {
  const drawerRef = useRef<HTMLDivElement>(null);

  const [drawerStyle, setDrawerStyle] = useState<React.CSSProperties>({});
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isMounted, setIsMounted] = useState<boolean>(false);
  const [isAnimatingIn, setIsAnimatingIn] = useState<boolean>(false);
  const [draftState, setDraftState] = useState<Record<string, boolean>>({});
  
  // Sync draft state from parent when drawer opens
  useEffect(() => {
    if (isOpen) {
      setDraftState({ ...legendState });
    }
  }, [isOpen]);

  const handleDraftToggle = (key: string) => {
    setDraftState(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleApplyAndClose = useCallback(() => {
    onApply(draftState);
    onClose();
    setSearchQuery("");
  }, [draftState, onApply, onClose]);

  const handleClose = useCallback(() => {
    onClose();
    setSearchQuery("");
  }, [onClose]);

  // Filter entries based on search query (case-insensitive)
  const filteredEntries = useMemo(() => {
    if (!searchQuery.trim()) return entries;
    const query = searchQuery.toLowerCase();
    return entries.filter(entry => entry.label.toLowerCase().includes(query));
  }, [entries, searchQuery]);

  // Smart positioning: check if drawer fits on right, otherwise position on left
  useEffect(() => {
    if (triggerElementRef?.current) {
      const drawerWidth = 250; // Fixed width

      // Get parent container bounds (GraphWrapper)
      const graphWrapper = triggerElementRef.current.closest(".relative") as HTMLElement;
      const graphWrapperRect = graphWrapper?.getBoundingClientRect() || {
        top: 0,
        left: 0,
        right: window.innerWidth,
        bottom: window.innerHeight,
        height: window.innerHeight,
        width: window.innerWidth,
      };

      const rightSpace = window.innerWidth - graphWrapperRect.right;
      const leftSpace = graphWrapperRect.left;

      let newStyle: React.CSSProperties;

      // Right-side drawer: slides in from right, exits to right
      // Left-side drawer: slides in from left, exits to left
      const baseStyle: React.CSSProperties = {
        position: "absolute",
        top: 0,
        height,
        width: `${drawerWidth}px`,
        zIndex: 40,
        backgroundColor: "white",
        display: "flex",
        flexDirection: "column",
        // transition: "transform 300ms ease-in-out, opacity 200ms ease-in-out",
        transition: "transform 600ms cubic-bezier(0.4, 0, 0.2, 1), opacity 400ms ease",
        willChange: "transform, opacity",
        opacity: isAnimatingIn ? 1 : 0,
      };

      if (rightSpace >= drawerWidth + 20) {
        newStyle = {
          ...baseStyle,
          right: `-${drawerWidth}px`,
          boxShadow: "-2px 0 4px rgba(0, 0, 0, 0.1)",
          borderLeft: "1px solid #e5e7eb",
          // transform: isAnimatingIn ? "translateX(0)" : `translateX(-${drawerWidth}px)`,
          transform: isAnimatingIn ? "translateX(0) scale(1)" : `translateX(-${drawerWidth}px) scale(0.98)`,
          opacity: isAnimatingIn ? 1 : 0,
        };
      } else if (leftSpace >= drawerWidth + 20) {
        newStyle = {
          ...baseStyle,
          left: `-${drawerWidth}px`,
          boxShadow: "2px 0 4px rgba(0, 0, 0, 0.1)",
          borderRight: "1px solid #e5e7eb",
          // transform: isAnimatingIn ? "translateX(0)" : `translateX(${drawerWidth}px)`,
          transform: isAnimatingIn ? "translateX(0) scale(1)" : `translateX(${drawerWidth}px) scale(0.98)`,
          opacity: isAnimatingIn ? 1 : 0,
        };
      } else {
        // Fallback: right side
        newStyle = {
          ...baseStyle,
          right: `15px`,
          boxShadow: "-2px 0 8px rgba(0, 0, 0, 0.1)",
          borderLeft: "1px solid #e5e7eb",
          transform: isAnimatingIn ? "translateX(0) scale(1)" : `translateX(-${drawerWidth}px) scale(0.98)`,
          opacity: isAnimatingIn ? 1 : 0,
        };
      }

      setDrawerStyle(newStyle);
    }
  }, [isAnimatingIn, triggerElementRef, height]);

  // Track mounted state for exit transition
  useEffect(() => {
    if (isOpen) {
      setIsMounted(true);
      // Delay to allow the DOM to render before triggering the CSS transition
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsAnimatingIn(true);
        });
      });
    } else {
      setIsAnimatingIn(false);
      // Wait for exit transition to finish before unmounting
      const timer = setTimeout(() => setIsMounted(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Handle ESC key - apply and close
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        handleClose();
      }
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
    }
    return () => {
      document.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen, handleClose]);

  // Click outside the drawer - apply and close
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (drawerRef.current?.contains(target)) return;
      if (triggerElementRef?.current?.contains(target)) return;
      handleClose();
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, handleClose, triggerElementRef]);

  if (!isMounted) return null;

  const targetEntries = filteredEntries.length > 0 ? filteredEntries : entries;
  const allHidden = targetEntries.every(e => draftState[e.key]);
  const allVisible = targetEntries.every(e => !draftState[e.key]);

  return (
    <div ref={drawerRef} className='flex flex-col' style={drawerStyle}>
      {/* Header */}
      <div className='sticky top-0 z-10 p-1 border-b border-gray-200 bg-white space-y-2'>
        <div className='flex items-center justify-between'>
          <div className='flex flex-col gap-1'>
            <h2 className='text-md font-semibold text-gray-900'>{title || "Legends"}</h2>
          </div>
          <button
            type='button'
            onClick={handleClose}
            className='text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-1 focus:ring-red-800 focus:ring-offset-2 rounded'
            aria-label='Close drawer'>
            <X className='text-red-500 hover:text-red-600 size-4' aria-hidden='true' />
          </button>
        </div>

        {/* Search Bar */}
        <div className='flex items-center gap-2'>
          <div className='relative flex-1'>
            <Input type='text' placeholder={placeHolder} value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className='py-1 text-sm' />
          </div>

          <button type='button' onClick={() => setSearchQuery("")} className='absolute right-2 p-1 text-red-500 hover:text-red-600' aria-label='Clear search'>
            <X className='size-3' />
          </button>
        </div>

        {/* Show All / Hide All */}
        <div className='flex items-center justify-end gap-1'>
          <button
            type='button'
            disabled={allVisible}
            onClick={() => setDraftState(prev => ({ ...prev, ...Object.fromEntries(targetEntries.map(e => [e.key, false])) }))}
            className={`text-xs px-2 py-1 font-semibold border-none hover:bg-transparent ${allVisible ? "text-gray-400 cursor-not-allowed" : "text-[#001D56] cursor-pointer"}`}>
            Show
          </button>
          <button
            type='button'
            disabled={allHidden}
            onClick={() => setDraftState(prev => ({ ...prev, ...Object.fromEntries(targetEntries.map(e => [e.key, true])) }))}
            className={`text-xs px-2 py-1 font-semibold border-none hover:bg-transparent ${allHidden ? "text-gray-400 cursor-not-allowed" : "text-[#001D56] cursor-pointer"}`}>
            Hide
          </button>
        </div>
      </div>

      {/* Body - Scrollable legend list */}
      <div className='flex-1 overflow-y-auto p-1'>
        {filteredEntries.length > 0 ? (
          filteredEntries.map(entry => {
            const isHidden = draftState[entry.key] ?? false;
            return (
              <div
                key={entry.key}
                onClick={() => handleDraftToggle(entry.key)}
                className={`flex items-center justify-between rounded transition-colors cursor-pointer px-1 py-0.5 ${isHidden ? "opacity-40" : "hover:bg-gray-50"}`}>
                <div className='flex items-center gap-2 flex-1'>
                  {/* Colored square */}
                  {showColorBox ? (
                    <span
                      className='inline-block rounded-sm flex-shrink-0'
                      style={{
                        width: "12px",
                        height: "12px",
                        backgroundColor: entry.color,
                      }}
                    />
                  ) : (
                    <span className='pl-0.5' />
                  )}
                  {/* Label */}
                  <span className='text-sm text-gray-700 flex-1'>{entry.label}</span>
                </div>

                {isHidden ? <EyeOff className='size-4 flex-shrink-0 ml-2' /> : <Eye className='size-4 flex-shrink-0 ml-2' />}
              </div>
            );
          })
        ) : (
          <div className='text-center py-8 text-gray-500 text-sm'>No legends match your search</div>
        )}
      </div>

      {/* Sticky Apply button */}
      <div className='sticky bottom-0 p-2 border-t border-gray-200 bg-white'>
        <Button variant='filled' size='xs' onClick={handleApplyAndClose} className='w-full'>
          Apply
        </Button>
      </div>
    </div>
  );
};

export default LegendDrawer;
