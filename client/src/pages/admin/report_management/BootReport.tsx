import { getDesks } from "@/api/admin/desk";
import { getBootReports } from "@/api/admin/game-session";
import CommonSearchPanel from "@/components/shared/CommonSearchPanel";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import DataTable from "@/components/shared/DataTable";
import SelectField from "@/components/shared/SelectField";
import { useLoading } from "@/contexts/LoadingContext";
import { BootReports, Desk } from "@/types";
import { User } from "@/types/User";
import { ColumnDef } from "@tanstack/react-table";
import { AxiosError } from "axios";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

const BootReport = () => {
  const stored = localStorage.getItem("loginUser");
  const loginUser: User | null = stored ? JSON.parse(stored) : null;
  const [bootReports, setBootReports] = useState<BootReports[]>([]);
  const [desks, setDesks] = useState<Desk[]>([]);
  const [selectedDesk, setSelectedDesk] = useState<string>("");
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
  const didFetch = useRef(false);
  const { t } = useTranslation();

  useEffect(() => {
    if (!didFetch.current) {
      const fetchDeskList = async () => {
        try {
          const result = await getDesks();
          const desksData: Desk[] = result.data.desks || [];
          setDesks(desksData);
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
        setBootReports(result.data.bootReports);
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

  const totals = useMemo(() => {
    if (!bootReports.length) return null;
    const sum = (key: keyof BootReports) =>
      bootReports.reduce((acc, d) => acc + Number(d[key] || 0), 0);
    return {
      id: -1,
      shoe_size: t("br_total"),
      total_amount: sum("total_amount"),
      valid_total_amount: sum("valid_total_amount"),
      win_lose_total_amount: sum("win_lose_total_amount"),
      wash_code_volume: sum("wash_code_volume"),
      commission_fee: sum("commission_fee"),
    } as BootReports;
  }, [bootReports, t]);

  const bootReportTotals = useMemo(
    () => (totals ? [...bootReports, totals] : bootReports),
    [bootReports, totals]
  );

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
    {
      accessorKey: "wash_code_volume",
      header: t("br_wash_code_volume"),
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return <span>{parseFloat(Number(data).toFixed(3)).toString()}</span>;
      },
    },
    {
      accessorKey: "commission_fee",
      header: t("br_commission"),
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return <span>{parseFloat(Number(data).toFixed(3)).toString()}</span>;
      },
    },
  ];

  return (
    <div>
      {!illegal && !prohibited ? (
        <div>
          <CommonSearchPanel
            key={searchKey}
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
            <DataTable
              columns={columns}
              data={bootReportTotals}
              title={t("br_title")}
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

export default BootReport;
