import { getDailyReports } from "@/api/admin/betResult";
import CommonSearchPanel from "@/components/shared/CommonSearchPanel";
import DataTable from "@/components/shared/DataTable";
import InputField from "@/components/shared/InputField";
import { useLoading } from "@/contexts/LoadingContext";
import type { DailyReports } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";
import { toast } from "sonner";

const DailyReport = () => {
  const [customerAccount, setCustomerAccount] = useState("");
  const [dailyReports, setDailyReports] = useState<DailyReports[]>([]);
  const { setIsLoading } = useLoading();

  const handleSearch = async (startDate: string, endDate: string) => {
    const filters = {
      startDate,
      endDate,
      customerAccount,
    };
    try {
      setIsLoading(true);
      const result = await getDailyReports(filters);
      setDailyReports(result.data.dailyReports ?? []);
    } catch (error) {
      console.error("Error fetching daily report", error);
      toast.error("Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  const columns: ColumnDef<DailyReports>[] = [
    { accessorKey: "date", header: "日期" },
    { accessorKey: "total_amount", header: "总投注额" },
    { accessorKey: "valid_total_amount", header: "有效投注额" },
    { accessorKey: "wash_code_amount", header: "洗码额" },
    {
      accessorKey: "win_lose_total_amount",
      header: "输赢",
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return (
          <span className={data < 0 ? "font-red" : ""}>{data ? data : 0}</span>
        );
      },
    },
    { accessorKey: "wash_code_payment", header: "洗码款" },
    {
      accessorKey: "total_win_lose",
      header: "总输赢",
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return (
          <span className={data < 0 ? "font-red" : ""}>{data ? data : 0}</span>
        );
      },
    },
  ];
  return (
    <div>
      <div>
        <CommonSearchPanel onSearch={handleSearch} initFlg={false}>
          <div className="filter-item">
            <label className="filter-label">代理帐号</label>
            <InputField
              id="customerAccountInput"
              defaultValue={customerAccount}
              required={false}
              onChange={(e) => {
                setCustomerAccount(e.target.value);
              }}
            />
          </div>
        </CommonSearchPanel>
      </div>
      <div className="mt-3">
        <DataTable columns={columns} data={dailyReports} />
      </div>
    </div>
  );
};

export default DailyReport;
