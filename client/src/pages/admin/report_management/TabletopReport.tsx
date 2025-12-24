import { getTabletopReports } from "@/api/admin/desk";
import "@/assets/css/report_management/tabletop.css";
import CommonSearchPanel from "@/components/shared/CommonSearchPanel";
import DataTable from "@/components/shared/DataTable";
import { useLoading } from "@/contexts/LoadingContext";
import { TabletopReports } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

const TabletopReport = () => {
  const [tabletopReports, setTabletopReports] = useState<TabletopReports[]>([]);
  const { setIsLoading } = useLoading();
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
    { accessorKey: "wash_code_volume", header: t("tr_wash_code_volume") },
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
      setTabletopReports(result.data.tabletopReports);
    } catch (error) {
      console.error("Fetch Error:", error);
    } finally {
      setIsLoading(false);
    }
  };
  const handleExport = () => console.log("Image 2 Export");
  return (
    <div>
      <CommonSearchPanel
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
    </div>
  );
};

export default TabletopReport;
