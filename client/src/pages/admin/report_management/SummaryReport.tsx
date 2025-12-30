import { getSummaryReports } from "@/api/admin/bet-result";
import CommonSearchPanel from "@/components/shared/CommonSearchPanel";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import DataTable from "@/components/shared/DataTable";
import InputField from "@/components/shared/InputField";
import { Button } from "@/components/ui/button";
import { useLoading } from "@/contexts/LoadingContext";
import { DirectMembers, SummaryReports, TotalData } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { AxiosError } from "axios";
import { useMemo, useState } from "react";

const SummaryReport = () => {
  const [targetAccount, setTargetAccount] = useState("");
  const [totalData, setTotalData] = useState<TotalData[]>([]);
  const [summaryReports, setSummaryReports] = useState<SummaryReports[]>([]);
  const [directMembers, setDirectMembers] = useState<DirectMembers[]>([]);
  const [changeAccount, setChangeAccount] = useState("");
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { setIsLoading } = useLoading();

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
      setTotalData(result.data.totalData);
      setSummaryReports(result.data.summaryReports);
      setDirectMembers(result.data.directMembers);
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
  const handleExport = () => console.log("Excel Export Function.");

  const totalDataColumns: ColumnDef<TotalData>[] = [
    { accessorKey: "total_amount", header: "总下注" },
    { accessorKey: "valid_total_amount", header: "有效投注" },
    {
      accessorKey: "wash_code_amount",
      header: "洗码额",
    },
    {
      accessorKey: "win_lose_total_amount",
      header: "玩家输赢",
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return (
          <span className={data < 0 ? "font-red" : ""}>{data ? data : 0}</span>
        );
      },
    },
    {
      accessorKey: "wash_code_payment",
      header: "洗码款",
    },
    {
      accessorKey: "total_win_lose",
      header: "实际输赢",
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return (
          <span className={data < 0 ? "font-red" : ""}>{data ? data : 0}</span>
        );
      },
    },
  ];
  const summaryReportColumns: ColumnDef<SummaryReports>[] = [
    { accessorKey: "account", header: "帐号" },
    { accessorKey: "real_name", header: "真实姓名" },
    { accessorKey: "name", header: "名称" },
    { accessorKey: "remaining_amount", header: "馀额" },
    { accessorKey: "total_balance", header: "总馀额" },
    { accessorKey: "total_amount", header: "总下注" },
    { accessorKey: "valid_total_amount", header: "有效投注" },
    { accessorKey: "wash_code_amount", header: "洗码额" },
    {
      accessorKey: "win_lose_total_amount",
      header: "玩家输赢",
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return (
          <span className={data < 0 ? "font-red" : ""}>{data ? data : 0}</span>
        );
      },
    },
    { accessorKey: "washing_ratio", header: "洗码比例" },
    { accessorKey: "wash_code_payment", header: "洗码款" },
    {
      accessorKey: "actual_win_lose",
      header: "实际输赢",
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return (
          <span className={data < 0 ? "font-red" : ""}>{data ? data : 0}</span>
        );
      },
    },
    { accessorKey: "account_for", header: "本级占成" },
    {
      accessorKey: "divided_into",
      header: "本级分成",
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return (
          <span className={data < 0 ? "font-red" : ""}>{data ? data : 0}</span>
        );
      },
    },
    { accessorKey: "share", header: "上级占成" },
    {
      accessorKey: "superior_divide",
      header: "上级分成",
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return (
          <span className={data < 0 ? "font-red" : ""}>{data ? data : 0}</span>
        );
      },
    },
    {
      id: "actions",
      header: "下级查看",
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
            下级代理
          </Button>
        );
      },
    },
  ];
  const directMemberColumns: ColumnDef<DirectMembers>[] = [
    { accessorKey: "account", header: "帐号" },
    { accessorKey: "real_name", header: "真实姓名" },
    { accessorKey: "name", header: "名称" },
    { accessorKey: "remaining_amount", header: "馀额" },
    { accessorKey: "total_amount", header: "总下注" },
    { accessorKey: "valid_total_amount", header: "有效投注" },
    { accessorKey: "wash_code_amount", header: "洗码额" },
    {
      accessorKey: "win_lose_total_amount",
      header: "玩家输赢",
      cell: ({ getValue }) => {
        const data = getValue() as number;
        return (
          <span className={data < 0 ? "font-red" : ""}>{data ? data : 0}</span>
        );
      },
    },
    { accessorKey: "washing_ratio", header: "洗码比例" },
    { accessorKey: "wash_code_payment", header: "洗码款" },
    {
      accessorKey: "actual_win_lose",
      header: "实际输赢",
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
      real_name: "合計",
      name: "",
      remaining_amount:
        directMembers.length === 0 ? 0 : sum("remaining_amount"),
      total_amount: directMembers.length === 0 ? 0 : sum("total_amount"),
      valid_total_amount:
        directMembers.length === 0 ? 0 : sum("valid_total_amount"),
      wash_code_amount:
        directMembers.length === 0 ? 0 : sum("wash_code_amount"),
      win_lose_total_amount:
        directMembers.length === 0 ? 0 : sum("win_lose_total_amount"),
      washing_ratio: "",
      wash_code_payment:
        directMembers.length === 0 ? 0 : sum("wash_code_payment"),
      actual_win_lose: directMembers.length === 0 ? 0 : sum("actual_win_lose"),
    } as DirectMembers;
    return [totalRow];
  }, [directMembers]);

  const directMemberTotal = useMemo(
    () => (members.length > 0 ? [...directMembers, ...members] : directMembers),
    [directMembers, members]
  );
  return (
    <div>
      {!errorDialogOpen ? (
        <div>
          <div>
            <CommonSearchPanel
              onSearch={handleSearch}
              onExport={handleExport}
              changeAccount={changeAccount}
              initFlg={true}
            >
              <InputField
                id="targetAccountInput"
                label="代理帐号"
                value={targetAccount}
                required={false}
                labelWidth="md:w-14"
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
              title="合計(下一级代理与直系下级会员合计)"
            />
          </div>
          <div className="mt-3">
            <DataTable
              columns={summaryReportColumns}
              data={summaryReports}
              title="汇总报表"
            />
          </div>
          <div className="mt-3">
            <DataTable
              columns={directMemberColumns}
              data={directMemberTotal}
              title="直系下级会员"
            />
          </div>
        </div>
      ) : (
        <div
          className={`min-h-screen flex flex-col items-center justify-center relative text-white bg-gray-200`}
        >
          <ConfirmDialog
            open={errorDialogOpen}
            onClose={() => {
              setTargetAccount("");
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

export default SummaryReport;
