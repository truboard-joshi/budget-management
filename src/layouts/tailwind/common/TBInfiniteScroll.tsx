import React, { useEffect, useRef, useState, useCallback, forwardRef } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import { CircleChevronDown } from "lucide-react";

interface TBInfiniteScrollProps {
  dataLength: number;
  next: () => void;
  hasMore: boolean;
  loaderText?: string;
  endMessage?: React.ReactNode;
  children: React.ReactNode;
  scrollTargetId?: string;
  height?: number | string; // optional height override
  maxHeight?: number | string; // optional max height override
  showManualButton?: boolean;
}

const TBInfiniteScroll = forwardRef<HTMLDivElement, TBInfiniteScrollProps>(
  ({ dataLength, next, hasMore, loaderText = "Loading more...", endMessage, children, scrollTargetId, height, maxHeight, showManualButton }, ref) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [isScrollable, setIsScrollable] = useState(true);

    useEffect(() => {
      if (!ref) return;
      if (typeof ref === "function") {
        ref(containerRef.current);
      } else {
        ref.current = containerRef.current;
      }
    }, [ref]);

    const checkScrollability = useCallback(() => {
      const el = containerRef.current;
      if (!el) return;

      const scrollEl = document.documentElement || document.body;
      const isScrollable = scrollEl.scrollHeight > scrollEl.clientHeight + 5;
      setIsScrollable(isScrollable);
    }, []);

    useEffect(() => {
      checkScrollability();

      const observer = new ResizeObserver(() => {
        checkScrollability();
      });

      if (containerRef.current) {
        observer.observe(containerRef.current);
      }

      return () => {
        if (containerRef.current) {
          observer.unobserve(containerRef.current);
        }
      };
    }, [checkScrollability, dataLength, hasMore]);

    return (
      <div
        ref={containerRef}
        id={scrollTargetId}
        style={{
          height: height,
          maxHeight: maxHeight,
          overflowY: "auto",
        }}>
        <InfiniteScroll
          dataLength={dataLength}
          style={{ overflow: "hidden" }}
          next={next}
          scrollableTarget={scrollTargetId}
          hasMore={hasMore}
          scrollThreshold={0.99}
          loader={
            isScrollable && hasMore ? (
              <div className='flex items-center justify-center mt-4 space-x-2'>
                <div className='w-5 h-5 border-2 border-gray-300 border-t-gray-800 rounded-full animate-spin' />
                <span className='font-semibold text-sm text-gray-700'>{loaderText}</span>
              </div>
            ) : null
          }
          endMessage={endMessage ? <div className='mt-4 text-center font-medium text-gray-700'>{endMessage}</div> : null}>
          <div className='flex flex-col space-y-2'>{children}</div>
        </InfiniteScroll>

        {/* Manual Fallback Button */}
        {showManualButton && !isScrollable && hasMore && (
          <div className='flex justify-end'>
            <button onClick={next} className='hover:bg-gray-100 transition' title='Load More'>
              <CircleChevronDown size='20' />
            </button>
          </div>
        )}
      </div>
    );
  },
);

TBInfiniteScroll.displayName = "TBInfiniteScroll";
export default TBInfiniteScroll;
