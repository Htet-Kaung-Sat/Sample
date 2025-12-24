import { getDesks } from "@/api/admin/desk";
import { getBootReports } from "@/api/admin/gameSession";
import CommonSearchPanel from "@/components/shared/CommonSearchPanel";
import DataTable from "@/components/shared/DataTable";
import SelectField from "@/components/shared/SelectField";
import { useLoading } from "@/contexts/LoadingContext";
import { BootReports, Desk } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

const BootReport = () => {
  const [bootReports, setBootReports] = useState<BootReports[]>([]);
  const [desks, setDesks] = useState<Desk[]>([]);
  const [selectedDesk, setSelectedDesk] = useState<string>("");
  const { setIsLoading } = useLoading();
  const didFetch = useRef(false);
  const { t } = useTranslation();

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
    { accessorKey: "shoe_size", header: t("br_number") },
    { accessorKey: "total_amount", header: t("br_bet") },
    { accessorKey: "valid_total_amount", header: t("br_valid_bet") },
    {
      accessorKey: "win_lose_total_amount",
      header: t("br_win_lose"),
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return (
          <span className={data < 0 ? "font-red" : ""}>{data ? data : 0}</span>
        );
      },
    },
    { accessorKey: "wash_code_volume", header: t("br_wash_code_volume") },
    { accessorKey: "commission_fee", header: t("br_commission") },
  ];

  return (
    <div>
      <CommonSearchPanel
        onSearch={handleSearch}
        onExport={handleExport}
        initFlg={false}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-2">
          <SelectField
            id="desk_id"
            label={t("br_table")}
            required={false}
            value={selectedDesk}
            labelWidth=""
            onChange={(newValue) => setSelectedDesk(newValue)}
            options={desks.map((d) => ({
              value: String(d.id),
              label: d.name,
            }))}
            selectWidth="w-50"
            placeholder={t("br_select_holder")}
          />
        </div>
      </CommonSearchPanel>
      <div className="mt-2">
        <DataTable columns={columns} data={bootReports} title={t("br_title")} />
      </div>
    </div>
  );
};

export default BootReport;
