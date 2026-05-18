import { useCallback, useEffect, useRef, useState } from "react";
import { Y_BRUSH_WIDTH } from "../../../utils/constants";

interface YAxisBrushProps {
  domain: [number, number];
  range: [number, number];
  onChange: (range: [number, number]) => void;
  position: "left" | "right";
  chartHeight: number;
  topOffset: number;
  formatValue?: (value: number) => string;
}

type DragTarget = "top" | "bottom" | "region" | null;

const valueToPx = (value: number, domain: [number, number], height: number): number => {
  const ratio = (value - domain[0]) / (domain[1] - domain[0]);
  return height - ratio * height;
};

const pxToValue = (px: number, domain: [number, number], height: number): number => {
  const ratio = (height - px) / height;
  return domain[0] + ratio * (domain[1] - domain[0]);
};

const MIN_HANDLE_GAP_PX = 4;

const defaultFormat = (v: number) => (Number.isFinite(v) ? v.toFixed(1) : "");

export const YAxisBrush = ({ domain, range, onChange, position, chartHeight, topOffset, formatValue = defaultFormat }: YAxisBrushProps) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ target: DragTarget; startY: number; startRange: [number, number] }>({
    target: null,
    startY: 0,
    startRange: [0, 0],
  });
  const rafRef = useRef<number>(0);
  const [isDragging, setIsDragging] = useState(false);
  const [hoveredHandle, setHoveredHandle] = useState<"top" | "bottom" | null>(null);

  const topPx = valueToPx(range[1], domain, chartHeight);
  const bottomPx = valueToPx(range[0], domain, chartHeight);

  const clampRange = useCallback(
    (newRange: [number, number]): [number, number] => {
      return [Math.max(domain[0], Math.min(newRange[0], newRange[1])), Math.min(domain[1], Math.max(newRange[0], newRange[1]))];
    },
    [domain],
  );

  const handleMouseDown = useCallback(
    (target: DragTarget) => (e: React.MouseEvent | React.TouchEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
      dragRef.current = { target, startY: clientY, startRange: [...range] as [number, number] };
      setIsDragging(true);
    },
    [range],
  );

  useEffect(() => {
    if (!isDragging) return;

    const handleMove = (e: MouseEvent | TouchEvent) => {
      const { target, startY, startRange } = dragRef.current;
      if (!target) return;

      const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
      const deltaY = clientY - startY;
      const deltaValue = -(deltaY / chartHeight) * (domain[1] - domain[0]);

      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        let newRange: [number, number];

        if (target === "top") {
          const newTop = startRange[1] + deltaValue;
          const minValue = pxToValue(valueToPx(startRange[0], domain, chartHeight) - MIN_HANDLE_GAP_PX, domain, chartHeight);
          newRange = [startRange[0], Math.max(newTop, minValue)];
        } else if (target === "bottom") {
          const newBottom = startRange[0] + deltaValue;
          const maxValue = pxToValue(valueToPx(startRange[1], domain, chartHeight) + MIN_HANDLE_GAP_PX, domain, chartHeight);
          newRange = [Math.min(newBottom, maxValue), startRange[1]];
        } else {
          const rangeSpan = startRange[1] - startRange[0];
          let newBottom = startRange[0] + deltaValue;
          let newTop = startRange[1] + deltaValue;

          if (newBottom < domain[0]) {
            newBottom = domain[0];
            newTop = domain[0] + rangeSpan;
          }
          if (newTop > domain[1]) {
            newTop = domain[1];
            newBottom = domain[1] - rangeSpan;
          }

          newRange = [newBottom, newTop];
        }

        onChange(clampRange(newRange));
      });
    };

    const handleUp = () => {
      dragRef.current.target = null;
      setIsDragging(false);
      cancelAnimationFrame(rafRef.current);
    };

    document.addEventListener("mousemove", handleMove);
    document.addEventListener("mouseup", handleUp);
    document.addEventListener("touchmove", handleMove);
    document.addEventListener("touchend", handleUp);

    return () => {
      document.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseup", handleUp);
      document.removeEventListener("touchmove", handleMove);
      document.removeEventListener("touchend", handleUp);
      cancelAnimationFrame(rafRef.current);
    };
  }, [isDragging, chartHeight, domain, onChange, clampRange]);

  const handleDoubleClick = useCallback(() => {
    onChange([domain[0], domain[1]]);
  }, [domain, onChange]);

  return (
    <div
      className='relative flex-shrink-0 select-none'
      style={{ width: Y_BRUSH_WIDTH, height: chartHeight, marginTop: topOffset }}
      onDoubleClick={handleDoubleClick}
      title='Double-click to reset'>
      {/* Track background — full height thin line */}
      <div ref={trackRef} className='absolute left-1/2 -translate-x-1/2 w-1 h-full bg-gray-300' />

      {/* Unselected region - top (muted thin line) */}
      {topPx > 0 && <div className='absolute left-1/2 -translate-x-1/2 w-1 bg-gray-200' style={{ top: 0, height: topPx }} />}

      {/* Unselected region - bottom (muted thin line) */}
      {bottomPx < chartHeight && (
        <div className='absolute left-1/2 -translate-x-1/2 w-1 bg-gray-200' style={{ top: bottomPx, height: chartHeight - bottomPx }} />
      )}

      {/* Selected region (draggable) — darker thin line */}
      <div
        className={`absolute left-1/2 -translate-x-1/2 w-0.5 bg-gray-500 ${
          isDragging && dragRef.current.target === "region" ? "cursor-grabbing" : "cursor-grab"
        }`}
        style={{ top: topPx, height: Math.max(bottomPx - topPx, 1) }}
        onMouseDown={handleMouseDown("region")}
        onTouchStart={handleMouseDown("region")}
      />

      {/* Top handle (high value) — circular dot */}
      <div
        className={`absolute left-1/2 -translate-x-1/2 bg-gray-500 border-2 border-white shadow-md ${
          isDragging && dragRef.current.target === "top" ? "cursor-grabbing" : "cursor-ns-resize"
        }`}
        style={{
          width: 12,
          height: 12,
          top: topPx - 6,
          borderRadius: "50%",
        }}
        onMouseDown={handleMouseDown("top")}
        onTouchStart={handleMouseDown("top")}
        onMouseEnter={() => setHoveredHandle("top")}
        onMouseLeave={() => !isDragging && setHoveredHandle(null)}>
        {(hoveredHandle === "top" || (isDragging && dragRef.current.target === "top")) && (
          <div
            className={`absolute top-1/2 -translate-y-1/2 whitespace-nowrap bg-gray-800 text-white text-[9px] leading-tight px-1.5 py-0.5 rounded shadow-md pointer-events-none z-20 ${
              position === "left" ? "left-full ml-1" : "right-full mr-1"
            }`}>
            {formatValue(range[1])}
          </div>
        )}
      </div>

      {/* Bottom handle (low value) — circular dot */}
      <div
        className={`absolute left-1/2 -translate-x-1/2 bg-gray-500 border-2 border-white shadow-md ${
          isDragging && dragRef.current.target === "bottom" ? "cursor-grabbing" : "cursor-ns-resize"
        }`}
        style={{
          width: 12,
          height: 12,
          top: bottomPx - 6,
          borderRadius: "50%",
        }}
        onMouseDown={handleMouseDown("bottom")}
        onTouchStart={handleMouseDown("bottom")}
        onMouseEnter={() => setHoveredHandle("bottom")}
        onMouseLeave={() => !isDragging && setHoveredHandle(null)}>
        {(hoveredHandle === "bottom" || (isDragging && dragRef.current.target === "bottom")) && (
          <div
            className={`absolute top-1/2 -translate-y-1/2 whitespace-nowrap bg-gray-800 text-white text-[9px] leading-tight px-1.5 py-0.5 rounded shadow-md pointer-events-none z-20 ${
              position === "left" ? "left-full ml-1" : "right-full mr-1"
            }`}>
            {formatValue(range[0])}
          </div>
        )}
      </div>
    </div>
  );
};

export default YAxisBrush;
