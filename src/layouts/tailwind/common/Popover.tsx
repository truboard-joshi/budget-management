"use client";
import { useEffect, useRef, useState, useCallback } from "react";

type Placement = "top" | "bottom" | "left" | "right";

type PopoverProps = {
  children: React.ReactNode;
  content: React.ReactNode;
  trigger?: "click" | "hover";
  placement?: Placement;
};

const placementClasses: Record<Placement, string> = {
  top: "bottom-full mb-2 left-1/2 -translate-x-1/2",
  bottom: "top-full mt-2 left-1/2 -translate-x-1/2",
  left: "right-full mr-2 top-1/2 -translate-y-1/2",
  right: "left-full ml-2 top-1/2 -translate-y-1/2",
};

function Popover({ children, content, trigger = "click", placement = "bottom" }: PopoverProps) {
  const [show, setShow] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const handleHover = useCallback(
    (visible: boolean) => {
      if (trigger === "hover") setShow(visible);
    },
    [trigger],
  );

  const handleClick = useCallback(() => {
    if (trigger === "click") setShow(prev => !prev);
  }, [trigger]);

  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
      setShow(false);
    }
  }, []);

  useEffect(() => {
    if (trigger === "click" && show) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [show, trigger, handleClickOutside]);

  return (
    <div ref={wrapperRef} onMouseEnter={() => handleHover(true)} onMouseLeave={() => handleHover(false)} className='relative w-fit h-fit flex justify-center'>
      <div
        onClick={handleClick}
        tabIndex={0}
        role='button'
        aria-haspopup='true'
        aria-expanded={show}
        style={{ cursor: trigger === "click" ? "pointer" : undefined }}>
        {children}
      </div>

      {show && (
        <div className={`absolute z-50 w-[200px] min-w-fit transition-all ${placementClasses[placement]}`}>
          <div className='rounded bg-white p-2 shadow-sm'>{content}</div>
        </div>
      )}
    </div>
  );
}

export default Popover;
