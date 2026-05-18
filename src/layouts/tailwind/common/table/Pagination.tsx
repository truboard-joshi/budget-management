const PaginationButton = ({
  children,
  onClick,
  disabled = false,
  active = false,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
}) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`
      px-2 py-1 md:px-3 md:py-2 text-sm rounded-md
      ${active ? "bg-truboard-primary text-white" : "text-gray-700"}
      ${
        disabled
          ? "cursor-not-allowed text-gray-400"
          : active
          ? "hover:bg-truboard-primary-900"
          : "hover:bg-gray-100"
      }
      focus:outline-none focus:ring-2 focus:ring-truboard-primary-900 focus:ring-offset-2
      min-w-[2rem] md:min-w-[2.5rem]
    `}
  >
    {children}
  </button>
);

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationProps) => {
  // Show fewer page numbers on mobile
  const visiblePages = window.innerWidth < 768 ? 3 : 5;

  const pageNumbers = Array.from(
    { length: Math.min(totalPages, visiblePages) },
    (_, i) => {
      if (totalPages <= visiblePages) return i + 1;

      const middle = Math.floor(visiblePages / 2);
      if (currentPage <= middle + 1) return i + 1;
      if (currentPage >= totalPages - middle)
        return totalPages - visiblePages + i + 1;
      return currentPage - middle + i;
    }
  );

  return (
    <div className="flex items-center justify-center mt-4 space-x-1 md:space-x-2">
      <PaginationButton
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
      >
        Prev
      </PaginationButton>

      {pageNumbers.map((page) => (
        <PaginationButton
          key={page}
          onClick={() => onPageChange(page)}
          active={currentPage === page}
        >
          {page}
        </PaginationButton>
      ))}

      <PaginationButton
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
      >
        Next
      </PaginationButton>
    </div>
  );
};

export default Pagination;
