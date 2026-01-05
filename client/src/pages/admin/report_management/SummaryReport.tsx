import { getSummaryReports } from "@/api/admin/bet-result";
import "@/assets/css/report_management/tabletop.css";
import CommonSearchPanel from "@/components/shared/CommonSearchPanel";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import DataTable from "@/components/shared/DataTable";
import InputField from "@/components/shared/InputField";
import { Button } from "@/components/ui/button";
import { useLoading } from "@/contexts/LoadingContext";
import { DirectMembers, SummaryReports, TotalData } from "@/types";
import { User } from "@/types/User";
import { ColumnDef } from "@tanstack/react-table";
import { AxiosError } from "axios";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

const SummaryReport = () => {
  const stored = localStorage.getItem("loginUser");
  const loginUser: User | null = stored ? JSON.parse(stored) : null;
  const [targetAccount, setTargetAccount] = useState("");
  const [totalData, setTotalData] = useState<TotalData[]>([]);
  const [summaryReports, setSummaryReports] = useState<SummaryReports[]>([]);
  const [directMembers, setDirectMembers] = useState<DirectMembers[]>([]);
  const [changeAccount, setChangeAccount] = useState("");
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

  const handleSearch = async (startDate: string, endDate: string) => {
    const filters = {
      startDate,
      endDate,
      targetAccount,
    };
    setChangeAccount("");
    try {
      setIsLoading(true);
      const result = await getSummaryReports(filters);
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
        setTotalData(result.data.totalData);
        setSummaryReports(result.data.summaryReports);
        setDirectMembers(result.data.directMembers);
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
          if (error.response?.data?.message === "查无资料") {
            setErrorMessage(t("no_data"));
          } else {
            setErrorMessage(error.response?.data?.message || t("no_data"));
          }
        } else {
          setErrorMessage(String(error));
        }
        setErrorDialogOpen(true);
        setIsLoading(false);
      }
    }
  };
  const handleExport = () => console.log("Excel Export Function.");

  const totalDataColumns: ColumnDef<TotalData>[] = [
    { accessorKey: "total_amount", header: t("sr_total_amount") },
    { accessorKey: "valid_total_amount", header: t("sr_valid_total_amount") },
    {
      accessorKey: "wash_code_amount",
      header: t("sr_wash_code_amount"),
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return <span>{parseFloat(Number(data).toFixed(3)).toString()}</span>;
      },
    },
    {
      accessorKey: "win_lose_total_amount",
      header: t("sr_win_lose_total_amount"),
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return (
          <span className={data < 0 ? "font-red" : ""}>{data ? data : 0}</span>
        );
      },
    },
    {
      accessorKey: "wash_code_payment",
      header: t("sr_wash_code_payment"),
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return <span>{parseFloat(Number(data).toFixed(3)).toString()}</span>;
      },
    },
    {
      accessorKey: "total_win_lose",
      header: t("sr_total_win_lose"),
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return (
          <span className={data < 0 ? "font-red" : ""}>
            {data ? parseFloat(Number(data).toFixed(3)).toString() : 0}
          </span>
        );
      },
    },
  ];
  const summaryReportColumns: ColumnDef<SummaryReports>[] = [
    { accessorKey: "account", header: t("sr_account") },
    { accessorKey: "name", header: t("sr_name") },
    { accessorKey: "remaining_amount", header: t("sr_remaining_amount") },
    { accessorKey: "total_balance", header: t("sr_total_balance") },
    { accessorKey: "total_amount", header: t("sr_total_amount") },
    { accessorKey: "valid_total_amount", header: t("sr_valid_total_amount") },
    { accessorKey: "wash_code_amount", header: t("sr_wash_code_amount") },
    {
      accessorKey: "win_lose_total_amount",
      header: t("sr_win_lose_total_amount"),
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return (
          <span className={data < 0 ? "font-red" : ""}>
            {data ? parseFloat(Number(data).toFixed(3)).toString() : 0}
          </span>
        );
      },
    },
    {
      accessorKey: "washing_ratio",
      header: t("sr_washing_ratio"),
      cell: ({ row }) => {
        const bonusType = row.original.bonus_type;
        if (bonusType === "single") {
          return (
            <p>
              {t("sr_bonus_one") +
                parseFloat(String(row.original.bonus_rate)) +
                "%"}
            </p>
          );
        } else if (bonusType === "both") {
          return (
            <p>
              {t("sr_bonus_two") +
                parseFloat(String(row.original.bonus_rate)) +
                "%"}
            </p>
          );
        }
      },
    },
    { accessorKey: "wash_code_payment", header: t("sr_wash_code_payment") },
    {
      accessorKey: "actual_win_lose",
      header: t("sr_total_win_lose"),
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return (
          <span className={data < 0 ? "font-red" : ""}>{data ? data : 0}</span>
        );
      },
    },
    { accessorKey: "account_for", header: t("sr_account_for") },
    {
      accessorKey: "divided_into",
      header: t("sr_divided_into"),
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return (
          <span className={data < 0 ? "font-red" : ""}>{data ? data : 0}</span>
        );
      },
    },
    { accessorKey: "share", header: t("sr_share") },
    {
      accessorKey: "superior_divide",
      header: t("sr_superior_divide"),
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return (
          <span className={data < 0 ? "font-red" : ""}>{data ? data : 0}</span>
        );
      },
    },
    {
      id: "actions",
      header: t("sr_action"),
      cell: ({ row }) => {
        if (!row.original.action) {
          return null;
        }
        return (
          <Button
            variant="success"
            size="sm"
            onClick={() => {
              setTargetAccount(row.original.account);
              setChangeAccount(row.original.account);
            }}
          >
            {t("sr_sub_agent")}
          </Button>
        );
      },
    },
  ];
  const directMemberColumns: ColumnDef<DirectMembers>[] = [
    { accessorKey: "account", header: t("sr_account") },
    {
      accessorKey: "name",
      header: t("sr_name"),
      cell: ({ row }) => {
        const content = t("sr_total");
        const isTotalsRow = row.original.account === "";
        return (
          <div className={isTotalsRow ? "merged-content-wrapper" : ""}>
            {content}
          </div>
        );
      },
    },
    { accessorKey: "remaining_amount", header: t("sr_remaining_amount") },
    { accessorKey: "total_amount", header: t("sr_total_amount") },
    { accessorKey: "valid_total_amount", header: t("sr_valid_total_amount") },
    { accessorKey: "wash_code_amount", header: t("sr_wash_code_amount") },
    {
      accessorKey: "win_lose_total_amount",
      header: t("sr_win_lose_total_amount"),
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return (
          <span className={data < 0 ? "font-red" : ""}>{data ? data : 0}</span>
        );
      },
    },
    {
      accessorKey: "washing_ratio",
      header: t("sr_washing_ratio"),
      cell: ({ row }) => {
        const bonusType = row.original.bonus_type;
        if (bonusType === "single") {
          return (
            <p>
              {t("sr_bonus_one") +
                parseFloat(String(row.original.bonus_rate)) +
                "%"}
            </p>
          );
        } else if (bonusType === "both") {
          return (
            <p>
              {t("sr_bonus_two") +
                parseFloat(String(row.original.bonus_rate)) +
                "%"}
            </p>
          );
        }
      },
    },
    { accessorKey: "wash_code_payment", header: t("sr_wash_code_payment") },
    {
      accessorKey: "actual_win_lose",
      header: t("sr_total_win_lose"),
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return (
          <span className={data < 0 ? "font-red" : ""}>{data ? data : 0}</span>
        );
      },
    },
  ];
  const members = useMemo(() => {
    const sum = (key: keyof DirectMembers) =>
      directMembers.reduce((acc, d) => acc + Number(d[key] || 0), 0);
    const totalRow = {
      id: -1,
      account: "",
      name: t("sr_total"),
      remaining_amount:
        directMembers.length === 0 ? 0 : sum("remaining_amount"),
      total_amount: directMembers.length === 0 ? 0 : sum("total_amount"),
      valid_total_amount:
        directMembers.length === 0 ? 0 : sum("valid_total_amount"),
      wash_code_amount:
        directMembers.length === 0
          ? 0
          : parseFloat(Number(sum("wash_code_amount")).toFixed(3)).toString(),
      win_lose_total_amount:
        directMembers.length === 0
          ? 0
          : parseFloat(
              Number(sum("win_lose_total_amount")).toFixed(3)
            ).toString(),
      washing_ratio: "",
      wash_code_payment:
        directMembers.length === 0
          ? 0
          : parseFloat(Number(sum("wash_code_payment")).toFixed(3)).toString(),
      actual_win_lose:
        directMembers.length === 0
          ? 0
          : parseFloat(Number(sum("actual_win_lose")).toFixed(3)).toString(),
    } as DirectMembers;
    return [totalRow];
  }, [directMembers]);

  const directMemberTotal = useMemo(
    () => (members.length > 0 ? [...directMembers, ...members] : directMembers),
    [directMembers, members]
  );
  return (
    <div>
      {!illegal && !prohibited ? (
        <div>
          <div>
            <CommonSearchPanel
              key={searchKey}
              onSearch={handleSearch}
              onExport={handleExport}
              changeAccount={changeAccount}
              initFlg={true}
            >
              <InputField
                id="targetAccountInput"
                label={t("sr_account1")}
                value={targetAccount}
                required={false}
                labelWidth=""
                inputWidth="w-50"
                onChange={(e) => {
                  setTargetAccount(e.target.value);
                }}
              />
            </CommonSearchPanel>
          </div>
          <div className="mt-3">
            <DataTable
              columns={totalDataColumns}
              data={totalData}
              title={t("sr_title1")}
            />
          </div>
          <div className="mt-3">
            <DataTable
              columns={summaryReportColumns}
              data={summaryReports}
              title={t("sr_title2")}
            />
          </div>
          <div className="mt-3">
            <DataTable
              columns={directMemberColumns}
              data={directMemberTotal}
              title="直系下级会员"
            />
          </div>
          <ConfirmDialog
            open={errorDialogOpen}
            onClose={() => {
              setErrorDialogOpen(false);
              setTargetAccount("");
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

export default SummaryReport;
