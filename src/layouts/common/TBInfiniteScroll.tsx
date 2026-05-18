import InfiniteScroll from "react-infinite-scroll-component";
import React, { useEffect, useRef, useState, useCallback, forwardRef } from "react";
import { CircleChevronDown, Loader } from "lucide-react";

interface TBInfiniteScrollProps {
  dataLength: number;
  next: () => void;
  hasMore: boolean;
  loaderText?: string;
  endMessage?: React.ReactNode;
  children: React.ReactNode;
}

const TBInfiniteScroll = forwardRef<HTMLDivElement, TBInfiniteScrollProps>(
  ({ dataLength, next, hasMore, loaderText = "Loading more...", endMessage, children }, ref) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [isScrollable, setIsScrollable] = useState(true);

    // Forward ref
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
      // Check on mount and whenever data changes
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
      <div ref={containerRef}>
        <InfiniteScroll
          dataLength={dataLength}
          next={next}
          hasMore={hasMore}
          scrollThreshold={0.99}
          loader={
            isScrollable && hasMore ? (
              <div className='flex items-center justify-center mt-4 space-x-2'>
                <Loader />
                <span className='text-sm font-semibold'>{loaderText}</span>
              </div>
            ) : null
          }
          endMessage={
            endMessage ? (
              <div className='flex items-center justify-center mt-4'>
                <strong>{endMessage}</strong>
              </div>
            ) : null
          }>
          <div className='flex flex-col space-y-2'>{children}</div>
        </InfiniteScroll>

        {/* Manual Fallback Button */}
        {!isScrollable && hasMore && (
          <div className='mt-2 flex justify-end'>
            <div className='relative group'>
              <button type='button' onClick={next} className='p-2 border border-gray-300 rounded hover:bg-gray-100 text-gray-600'>
                <CircleChevronDown />
              </button>
              <span className='absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-black text-white text-xs rounded px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity'>
                Load More
              </span>
            </div>
          </div>
        )}
      </div>
    );
  },
);

TBInfiniteScroll.displayName = "TBInfiniteScroll";
export default TBInfiniteScroll;
