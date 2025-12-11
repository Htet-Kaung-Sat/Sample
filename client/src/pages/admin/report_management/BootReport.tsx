import { getDesks } from "@/api/admin/desk";
import { getBootReports } from "@/api/admin/gameSession";
import CommonSearchPanel from "@/components/shared/CommonSearchPanel";
import DataTable from "@/components/shared/DataTable";
import SelectField from "@/components/shared/SelectField";
import { useLoading } from "@/contexts/LoadingContext";
import { BootReports, Desk } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

const BootReport = () => {
  const [bootReports, setBootReports] = useState<BootReports[]>([]);
  const [desks, setDesks] = useState<Desk[]>([]);
  const [selectedDesk, setSelectedDesk] = useState<string>("");
  const { setIsLoading } = useLoading();
  const didFetch = useRef(false);

  useEffect(() => {
    if (!didFetch.current) {
      const fetchDeskList = async () => {
        try {
          const result = await getDesks();
          const desksData: Desk[] = result.data.desks || [];
          setDesks(desksData);
        } catch (err) {
          toast.error("Failed to fetch desks.");
          console.error(err);
        }
      };
      fetchDeskList();
      didFetch.current = true;
    }
  }, []);

  const handleSearch = async (startDate: string, endDate: string) => {
    const filters = {
      startDate,
      endDate,
      deskId: parseInt(selectedDesk),
    };
    try {
      setIsLoading(true);
      const result = await getBootReports(filters);
      setBootReports(result.data.bootReports);
    } catch (error) {
      console.error("Fetch Error:", error);
    } finally {
      setIsLoading(false);
    }
  };
  const handleExport = () => console.log("Image 2 Export");

  const columns: ColumnDef<BootReports>[] = [
    { accessorKey: "shoe_size", header: "靴号" },
    { accessorKey: "total_amount", header: "下注" },
    { accessorKey: "valid_total_amount", header: "有效投注" },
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
    { accessorKey: "wash_code_volume", header: "洗码量" },
    { accessorKey: "commission_fee", header: "洗码费" },
  ];

  return (
    <div>
      <CommonSearchPanel
        onSearch={handleSearch}
        onExport={handleExport}
        initFlg={false}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-2">
          <div className="filter-item" style={{ minWidth: "200px" }}>
            <label
              className="filter-label"
              style={{
                textAlign: "left",
                marginTop: "4px",
              }}
            >
              桌台
            </label>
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
              placeholder="请选择"
            />
          </div>
        </div>
      </CommonSearchPanel>
      <div className="mt-2">
        <DataTable columns={columns} data={bootReports} title="靴报表" />
      </div>
    </div>
  );
};

export default BootReport;
