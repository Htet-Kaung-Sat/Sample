import { getTableTops } from "@/api/admin/desk";
import "@/assets/css/TableTop.css";
import CommonSearchPanel from "@/components/shared/CommonSearchPanel";
import DataTable from "@/components/shared/DataTable";
import { useLoading } from "@/contexts/LoadingContext";
import { tableTops } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { useMemo, useState } from "react";

const TabletopReport = () => {
  const [tableTops, setTableTops] = useState<tableTops[]>([]);
  const { setIsLoading } = useLoading();
  const columns: ColumnDef<tableTops>[] = [
    { accessorKey: "desk_no", header: "台号" },
    {
      accessorKey: "name",
      header: "台名",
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
    { accessorKey: "total_amount", header: "下注" },
    { accessorKey: "valid_total_amount", header: "有效投注" },
    {
      header: "输赢",
      cell: ({ row }) => {
        const total =
          Number(row.original.win_total_amount || 0) -
          Number(row.original.lose_total_amount || 0);
        return (
          <span className={total >= 0 ? "" : "text-red-600"}>{total}</span>
        );
      },
    },
    { accessorKey: "wash_code_volume", header: "洗码量" },
    { accessorKey: "water_bill", header: "水费" },
  ];
  const totals = useMemo(() => {
    if (!tableTops.length) return null;
    const sum = (key: keyof tableTops) =>
      tableTops.reduce((acc, d) => acc + Number(d[key] || 0), 0);
    return {
      id: -1,
      desk_no: "",
      name: "合計",
      total_amount: sum("total_amount"),
      valid_total_amount: sum("valid_total_amount"),
      win_total_amount: sum("win_total_amount"),
      lose_total_amount: sum("lose_total_amount"),
      winOrLose: sum("win_total_amount") - sum("lose_total_amount"),
      wash_code_volume: sum("wash_code_volume"),
      water_bill: sum("water_bill"),
    } as tableTops;
  }, [tableTops]);

  const tableTopTotals = useMemo(
    () => (totals ? [...tableTops, totals] : tableTops),
    [tableTops, totals]
  );
  const handleSearch = async (startDate: string, endDate: string) => {
    setTableTops([]);
    const filters = {
      startDate,
      endDate,
    };
    try {
      setIsLoading(true);
      const result = await getTableTops(filters);
      setTableTops(result.data.tableTops);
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
        <DataTable columns={columns} data={tableTopTotals} title={"台面报表"} />
      </div>
    </div>
  );
};

export default TabletopReport;
