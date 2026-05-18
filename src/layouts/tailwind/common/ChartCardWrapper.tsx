import { Loader } from "lucide-react";
import { ReactNode } from "react";

interface ChartCardWrapperProps {
  title: string;
  loading?: boolean;
  isEmpty?: boolean;
  noDataText?: ReactNode;
  height?: string;
  children: ReactNode;
  footer?: boolean;
  footerText?: ReactNode;
}

const ChartCardWrapper = ({
  title,
  loading = false,
  isEmpty = false,
  noDataText = "No data found!",
  height = "350px",
  children,
  footer = false,
  footerText,
}: ChartCardWrapperProps) => {
  return (
    <div className='rounded-lg bg-white flex flex-col gap-4' style={{ minHeight: height }}>
      <div className='bm'>
        <h3 className='text-truboard-primary font-semibold'>{title}</h3>
      </div>

      {loading ? (
        <div className='flex items-center justify-center py-10'>
          <div className='flex items-center gap-2 text-gray-600'>
            <Loader className='animate-spin' size={20} />
            <span>Loading...</span>
          </div>
        </div>
      ) : isEmpty ? (
        // Empty State
        <div className='flex items-center justify-center py-10'>
          <div className='text-sm text-gray-500'>{noDataText}</div>
        </div>
      ) : (
        children
      )}
      {footer && footerText}
    </div>
  );
};

export default ChartCardWrapper;
