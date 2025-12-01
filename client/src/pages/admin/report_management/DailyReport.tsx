import { getBetResultsByUserId } from "@/api/admin/betResult";
import BasePagination from "@/components/shared/BasePagination";
import CommonSearchPanel from "@/components/shared/CommonSearchPanel";
import DataTable from "@/components/shared/DataTable";
import { useLoading } from "@/contexts/LoadingContext";
import type { DailyReport } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";
import { toast } from "sonner";

const DailyReportPage = () => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [totalItems, setTotalItems] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [codePage, setCodePage] = useState(1);
  const [customerAccount, setCustomerAccount] = useState("");
  const [dailyReports, setDailyReports] = useState<DailyReport[]>([]);
  const { setIsLoading } = useLoading();

  type FormValues = {
    customerAccount: string;
    startDate: string;
    endDate: string;
  };
  const fetchBetResultsByUserId = async (payload: FormValues) => {
    try {
      setIsLoading(true);
      const result = await getBetResultsByUserId(payload);
      setDailyReports(result.data.dailyReports ?? []);
      setCodePage(result.data.pagination.page);
      setTotalItems(result.data.pagination.total);
    } catch (error) {
      console.error("Error fetching daily report", error);
      toast.error("Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async (
    startDate: string,
    endDate: string,
    commonPage: number | undefined,
    commonPageSize: number | undefined
  ) => {
    setStartDate(startDate);
    setEndDate(endDate);
    const filters = {
      startDate,
      endDate,
      customerAccount,
      page: commonPage,
      pageSize: commonPageSize,
    };
    await fetchBetResultsByUserId(filters);
  };
  const handlePageChange = async (page: number) => {
    setCodePage(page);
    const finalStartStr = startDate;
    const finalEndStr = endDate;
    await handleSearch(finalStartStr, finalEndStr, page, pageSize);
  };
  const handleLimitChange = async (limit: number) => {
    setPageSize(limit);
    setCodePage(1);
    const finalStartStr = startDate;
    const finalEndStr = endDate;
    await handleSearch(finalStartStr, finalEndStr, 1, limit);
  };

  const columns: ColumnDef<DailyReport>[] = [
    { accessorKey: "date", header: "日期" },
    { accessorKey: "total_amount", header: "总投注额" },
    { accessorKey: "valid_amount", header: "有效投注额" },
    {
      accessorKey: "wash_code_amount",
      header: "洗码额",
    },
    {
      accessorKey: "win_lose",
      header: "输赢",
      cell: ({ row }) => {
        const win_lose =
          row.original.win_total_amount - row.original.lose_total_amount;
        return win_lose;
      },
    },
    {
      accessorKey: "wash_code_payment",
      header: "洗码款",
    },
    {
      accessorKey: "total_win_lose",
      header: "总输赢",
      cell: ({ row }) => {
        const win_lose =
          row.original.win_total_amount - row.original.lose_total_amount;
        return win_lose;
      },
    },
  ];
  return (
    <div>
      <div>
        <CommonSearchPanel
          onSearch={handleSearch}
          initFlg={true}
          commonPage={codePage}
          commonPageSize={pageSize}
        >
          <div className="filter-item">
            <label className="filter-label">代理帐号</label>
            <input
              className="filter-input"
              value={customerAccount}
              onChange={(e) => setCustomerAccount(e.target.value)}
            />
          </div>
        </CommonSearchPanel>
      </div>
      <div className="mt-3">
        <DataTable columns={columns} data={dailyReports} />
      </div>
      <BasePagination
        currentPage={codePage}
        totalItems={totalItems}
        initialLimit={pageSize}
        onPageChange={handlePageChange}
        onLimitChange={handleLimitChange}
      />
    </div>
  );
};

export default DailyReportPage;
