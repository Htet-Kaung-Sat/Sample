import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

interface AppPaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

const BasePagination = ({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
}: AppPaginationProps) => {
  const totalPages = Math.ceil(totalItems / pageSize);
  const getPageNumbers = () => {
    let start = Math.max(1, currentPage - 1);
    const end = Math.min(totalPages, start + 2);
    start = Math.max(1, end - 2);

    const pages = [];
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            onClick={() => currentPage > 1 && onPageChange(currentPage - 1)}
          />
        </PaginationItem>
        {pageNumbers.map((num) => (
          <PaginationItem key={num}>
            <PaginationLink
              isActive={currentPage === num}
              onClick={() => onPageChange(num)}
            >
              {num}
            </PaginationLink>
          </PaginationItem>
        ))}
        {pageNumbers[pageNumbers.length - 1] < totalPages && (
          <PaginationItem>
            <PaginationEllipsis />
          </PaginationItem>
        )}
        <PaginationItem>
          <PaginationNext
            onClick={() =>
              currentPage < totalPages && onPageChange(currentPage + 1)
            }
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
};

export default BasePagination;
