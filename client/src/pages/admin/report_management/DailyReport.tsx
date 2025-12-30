import { getDailyReports } from "@/api/admin/bet-result";
import CommonSearchPanel from "@/components/shared/CommonSearchPanel";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import DataTable from "@/components/shared/DataTable";
import InputField from "@/components/shared/InputField";
import { useLoading } from "@/contexts/LoadingContext";
import type { DailyReports } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { AxiosError } from "axios";
import { useState } from "react";
import { useTranslation } from "react-i18next";

const DailyReport = () => {
  const [customerAccount, setCustomerAccount] = useState("");
  const [dailyReports, setDailyReports] = useState<DailyReports[]>([]);
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { setIsLoading } = useLoading();
  const { t } = useTranslation();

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
      setIsLoading(false);
    } catch (error) {
      if (error instanceof AxiosError) {
        setErrorMessage(error.response?.data?.message || "查无资料");
      } else {
        setErrorMessage("An unexpected error occurred");
      }
      setIsLoading(false);
      setErrorDialogOpen(true);
    }
  };

  const columns: ColumnDef<DailyReports>[] = [
    { accessorKey: "date", header: t("dr_date") },
    { accessorKey: "total_amount", header: t("dr_total_bets") },
    { accessorKey: "valid_total_amount", header: t("dr_valid_bets") },
    { accessorKey: "wash_code_amount", header: t("dr_wash_code_amount") },
    {
      accessorKey: "win_lose_total_amount",
      header: t("dr_wins_losses"),
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return (
          <span className={data < 0 ? "font-red" : ""}>{data ? data : 0}</span>
        );
      },
    },
    { accessorKey: "wash_code_payment", header: t("dr_wash_code_payment") },
    {
      accessorKey: "total_win_lose",
      header: t("dr_total_wins_losses"),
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
      {!errorDialogOpen ? (
        <div>
          <div>
            <CommonSearchPanel
              onSearch={handleSearch}
              initFlg={false}
              includeTime={false}
            >
              <InputField
                id="customerAccountInput"
                label="代理帐号"
                defaultValue={customerAccount}
                required={false}
                labelWidth=""
                inputWidth="w-50"
                onChange={(e) => {
                  setCustomerAccount(e.target.value);
                }}
              />
            </CommonSearchPanel>
          </div>
          <div className="mt-3">
            <DataTable columns={columns} data={dailyReports} />
          </div>
        </div>
      ) : (
        <div
          className={`min-h-screen flex flex-col items-center justify-center relative text-white bg-gray-200`}
        >
          <ConfirmDialog
            open={errorDialogOpen}
            onClose={() => {
              setCustomerAccount("");
              setErrorDialogOpen(false);
            }}
            status="fail"
            message={errorMessage ?? ""}
          />
        </div>
      )}
    </div>
  );
};

export default DailyReport;
