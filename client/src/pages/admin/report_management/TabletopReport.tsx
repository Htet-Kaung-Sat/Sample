import { getTabletopReports } from "@/api/admin/desk";
import "@/assets/css/report_management/tabletop.css";
import CommonSearchPanel from "@/components/shared/CommonSearchPanel";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import DataTable from "@/components/shared/DataTable";
import { useLoading } from "@/contexts/LoadingContext";
import { TabletopReports } from "@/types";
import { User } from "@/types/User";
import { ColumnDef } from "@tanstack/react-table";
import { AxiosError } from "axios";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

const TabletopReport = () => {
  const stored = localStorage.getItem("loginUser");
  const loginUser: User | null = stored ? JSON.parse(stored) : null;
  const [tabletopReports, setTabletopReports] = useState<TabletopReports[]>([]);
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [prohibited, setProhibited] = useState(false);
  const [illegal, setIllegal] = useState(false);
  const [searchKey, setSearchKey] = useState(0);
  const handleReload = () => {
    setSearchKey((prev) => prev + 1);
  };
  const { setIsLoading } = useLoading();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const columns: ColumnDef<TabletopReports>[] = [
    { accessorKey: "desk_no", header: t("tr_no") },
    {
      accessorKey: "name",
      header: t("tr_name"),
      cell: ({ row }) => {
        const content = row.original.name;
        const isTotalsRow = row.original.desk_no === "";
        return (
          <div className={isTotalsRow ? "merged-content-wrapper" : ""}>
            {content}
          </div>
        );
      },
    },
    { accessorKey: "total_amount", header: t("tr_bet") },
    { accessorKey: "valid_total_amount", header: t("tr_valid_bet") },
    {
      accessorKey: "win_lose_total_amount",
      header: t("tr_win_lose"),
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return (
          <span className={data < 0 ? "font-red" : ""}>{data ? data : 0}</span>
        );
      },
    },
    {
      accessorKey: "wash_code_volume",
      header: t("tr_wash_code_volume"),
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return <span>{parseFloat(Number(data).toFixed(3)).toString()}</span>;
      },
    },
    { accessorKey: "water_bill", header: t("tr_fee") },
  ];
  const totals = useMemo(() => {
    if (!tabletopReports.length) return null;
    const sum = (key: keyof TabletopReports) =>
      tabletopReports.reduce((acc, d) => acc + Number(d[key] || 0), 0);
    return {
      id: -1,
      desk_no: "",
      name: t("tr_total"),
      total_amount: sum("total_amount"),
      valid_total_amount: sum("valid_total_amount"),
      win_lose_total_amount: sum("win_lose_total_amount"),
      wash_code_volume: sum("wash_code_volume"),
      water_bill: sum("water_bill"),
    } as TabletopReports;
  }, [tabletopReports, t]);

  const tableTopTotals = useMemo(
    () => (totals ? [...tabletopReports, totals] : tabletopReports),
    [tabletopReports, totals]
  );
  const handleSearch = async (startDate: string, endDate: string) => {
    setTabletopReports([]);
    const filters = {
      startDate,
      endDate,
    };
    try {
      setIsLoading(true);
      const result = await getTabletopReports(filters);
      let dayDiff = 0;
      if (startDate) {
        const getAdjustedDate = (dateInput: string | Date) => {
          const d = new Date(dateInput);
          if (d.getHours() < 7) {
            d.setDate(d.getDate() - 1);
          }
          d.setHours(7, 0, 0, 0);
          return d;
        };
        const adjustedStart = getAdjustedDate(startDate);
        const adjustedNow = getAdjustedDate(new Date());

        const diffInMs = adjustedNow.getTime() - adjustedStart.getTime();
        dayDiff = Math.round(diffInMs / (1000 * 60 * 60 * 24));
      }
      setIsLoading(false);
      if (
        loginUser?.day_limit &&
        (dayDiff > loginUser?.day_limit ||
          (loginUser?.day_limit > 0 && startDate === ""))
      ) {
        setErrorMessage(
          t("common_day_error_part1") +
            loginUser?.day_limit +
            t("common_day_error_part2")
        );
        setErrorDialogOpen(true);
      } else {
        setTabletopReports(result.data.tabletopReports);
      }
      setIsLoading(false);
    } catch (error) {
      if (error === "prohibited") {
        setProhibited(true);
        setIsLoading(true);
        return false;
      } else {
        if (error === "illegal") {
          setIllegal(true);
          setErrorMessage(t("dialog_illegal"));
        } else if (error instanceof AxiosError) {
          setErrorMessage(error.response?.data?.message ?? String(error));
        } else {
          setErrorMessage(String(error));
        }
        setErrorDialogOpen(true);
        setIsLoading(false);
      }
    }
  };
  const handleExport = () => console.log("Image 2 Export");
  return (
    <div>
      {!illegal && !prohibited ? (
        <div>
          <CommonSearchPanel
            key={searchKey}
            onSearch={handleSearch}
            onExport={handleExport}
            initFlg={true}
            commonPage={0}
            commonPageSize={0}
          ></CommonSearchPanel>
          <div className="mt-2">
            <DataTable
              columns={columns}
              data={tableTopTotals}
              title={t("tr_title")}
            />
          </div>
          <ConfirmDialog
            open={errorDialogOpen}
            onClose={() => {
              setErrorDialogOpen(false);
              handleReload();
            }}
            status="fail"
            message={errorMessage ?? ""}
          />
        </div>
      ) : (
        <div
          className={`min-h-screen flex flex-col items-center justify-center relative text-white ${
            errorDialogOpen ? "bg-gray-200" : "bg-[#483e39]"
          }`}
        >
          <ConfirmDialog
            open={errorDialogOpen}
            onClose={() => {
              setErrorDialogOpen(false);
              navigate("/admin");
            }}
            status="fail"
            message={errorMessage ?? ""}
          />
        </div>
      )}
    </div>
  );
};

export default TabletopReport;
