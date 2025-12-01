import { getBootSummary, getDesks } from "@/api/admin/desk";
import "@/assets/css/CodeLookup.css";
import CommonSearchPanel from "@/components/shared/CommonSearchPanel";
import DataTable from "@/components/shared/DataTable";
import SelectField from "@/components/shared/SelectField";
import { useLoading } from "@/contexts/LoadingContext";
import { BootSummary, Desk } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const BootReport = () => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [boots, setBoots] = useState<BootSummary[]>([]);
  const [desks, setDesks] = useState<Desk[]>([]);
  const [selectedDesk, setSelectedDesk] = useState<string>("");
  const { setIsLoading } = useLoading();

  useEffect(() => {
    if (selectedDesk) {
      fetchDeskSummary(Number(selectedDesk), startDate, endDate);
    }
  }, [selectedDesk, startDate, endDate]);

  useEffect(() => {
    const fetchDeskList = async () => {
      try {
        const result = await getDesks();
        const desksData: Desk[] = result.data.desks || [];
        setDesks(desksData);
        if (desksData.length > 0) setSelectedDesk(String(desksData[0].id));
      } catch (err) {
        toast.error("Failed to fetch desks.");
        console.error(err);
      }
    };
    fetchDeskList();
  }, []);

  const fetchDeskSummary = async (deskId: number, s: string, e: string) => {
    try {
      setIsLoading(true);
      const filters = {
        startDate: s,
        endDate: e,
      };
      const result = await getBootSummary(deskId, filters);
      setBoots(result.data.bootSummaries);
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async (
    startDate: string,
    endDate: string,
    commonPage?: number | undefined,
    commonPageSize?: number | undefined
  ) => {
    setStartDate(startDate);
    setEndDate(endDate);
    const filters = {
      startDate,
      endDate,
      page: commonPage,
      pageSize: commonPageSize,
    };
    try {
      setIsLoading(true);
      const result = await getBootSummary(Number(selectedDesk), filters);
      setBoots(result.data.bootSummaries);
    } catch (error) {
      console.error("Fetch Error:", error);
    } finally {
      setIsLoading(false);
    }
  };
  const handleExport = () => console.log("Image 2 Export");

  const columns: ColumnDef<BootSummary>[] = [
    { accessorKey: "total_sessions", header: "靴号" },
    { accessorKey: "total_amount", header: "下注" },
    { accessorKey: "valid_total_amount", header: "有效投注" },
    {
      accessorKey: "winOrLose",
      header: "输赢",
      cell: ({ row }) => {
        const win_lose =
          Number(row.original.win_total_amount) -
          Number(row.original.lose_total_amount);
        return win_lose;
      },
    },
    { accessorKey: "wash_code_volume", header: "洗码量" },
    { accessorKey: "commission_fee", header: "洗码费" },
  ];

  return (
    <div>
      <CommonSearchPanel
        onSearch={handleSearch}
        onExport={handleExport}
        initFlg={true}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-2">
          <div className="filter-item">
            <label className="filter-label">桌台</label>
            <SelectField
              id="desk_id"
              required={false}
              value={selectedDesk}
              onChange={(newValue) => setSelectedDesk(newValue)}
              options={desks.map((d) => ({
                value: String(d.id),
                label: d.name,
              }))}
              selectWidth="w-full"
              placeholder="桌台"
            />
          </div>
        </div>
      </CommonSearchPanel>
      <div className="mt-2">
        <DataTable columns={columns} data={boots} title="靴报表" />
      </div>
    </div>
  );
};

export default BootReport;
