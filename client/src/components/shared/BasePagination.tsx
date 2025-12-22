import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

interface AppPaginationProps {
  currentPage: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  initialLimit?: number;
}

const BasePagination = ({
  currentPage,
  totalItems,
  onPageChange,
  onLimitChange,
  initialLimit = 20,
}: AppPaginationProps) => {
  const [pageSize, setPageSize] = useState(initialLimit);
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const { t } = useTranslation();
  const getPageNumbers = () => {
    let start = Math.max(1, currentPage - 1);
    const end = Math.min(totalPages, start + 2);
    start = Math.max(1, end - 2);

    const pages: number[] = [];
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  };

  const pageNumbers = getPageNumbers();
  const limits = [10, 20, 50, 100];

  const handleLimitChange = (value: number) => {
    setPageSize(value);
    onPageChange(1);
    onLimitChange?.(value);
  };

  useEffect(() => {
    setPageSize(initialLimit);
  }, [initialLimit]);

  return (
    <div className="flex items-center justify-between w-full gap-4">
      <label htmlFor="rows-per-page">{t("row_per_page")}</label>
      <select
        id="rows-per-page"
        value={pageSize}
        onChange={(e) => handleLimitChange(Number(e.target.value))}
        className="rounded border px-2 py-1 text-sm"
      >
        {limits.map((l) => (
          <option key={l} value={l}>
            {l}
          </option>
        ))}
      </select>

      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              disabled={currentPage <= 1}
              onClick={() => currentPage > 1 && onPageChange(currentPage - 1)}
            />
          </PaginationItem>
          {pageNumbers.map((num) => (
            <PaginationItem key={num}>
              <PaginationLink
                href="#"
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
              disabled={currentPage >= totalPages}
              onClick={() =>
                currentPage < totalPages && onPageChange(currentPage + 1)
              }
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
      <div className="flex items-center justify-between">
        {t("total_data")} {totalItems}
      </div>
    </div>
  );
};

export default BasePagination;
