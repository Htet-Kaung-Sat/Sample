import {
  getAgentsAndSubAgentbyDate,
  getMembersBetsbyDate,
  getUserBetResultsbyDate,
} from "@/api/admin/betResult";
import BasePagination from "@/components/shared/BasePagination";
import CommonSearchPanel from "@/components/shared/CommonSearchPanel";
import DataTable from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { useLoading } from "@/contexts/LoadingContext";
import type {
  AgentMemberResult,
  AgentSubAngentResults,
  MembersBets,
} from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";
import { toast } from "sonner";

const SummaryReport = () => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [totalItems, setTotalItems] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [codePage, setCodePage] = useState(1);
  const [customerAccount, setCustomerAccount] = useState("");
  const [membersBetsResult, setMembersBetsResult] = useState<MembersBets[]>([]);
  const [agentMemberResults, setAgentMemberResults] = useState<
    AgentMemberResult[]
  >([]);
  const [agentSubAgentResult, setAgentSubAgentResult] = useState<
    AgentSubAngentResults[]
  >([]);
  const { setIsLoading } = useLoading();
  type FormValues = {
    customerAccount: string;
    startDate: string;
    endDate: string;
  };

  const fetchUserBetResultsbyDate = async (payload: FormValues) => {
    try {
      setIsLoading(true);
      const result = await getUserBetResultsbyDate(payload);
      setAgentMemberResults(result.data.memberAgentResults ?? []);
    } catch (error) {
      console.error("Error fetching User Bet Results byDate", error);
      toast.error("Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };
  const fetchAgentsAndSubAgentbyDate = async (payload: FormValues) => {
    try {
      setIsLoading(true);
      const result = await getAgentsAndSubAgentbyDate(payload);
      setAgentSubAgentResult(result.data.agentSubAngentResults ?? []);
      setCodePage(result.data.pagination.page);
      setTotalItems(result.data.pagination.total);
    } catch (error) {
      console.error("Error fetching Agents And SubAgent byDate", error);
      toast.error("Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };
  const fetchMembersBetsbyDate = async (payload: FormValues) => {
    try {
      setIsLoading(true);
      const result = await getMembersBetsbyDate(payload);
      setMembersBetsResult(result.data.membersBets ?? []);
      setCodePage(result.data.pagination.page);
      setTotalItems(result.data.pagination.total);
    } catch (error) {
      console.error("Error fetching Members Bets byDate", error);
      toast.error("Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearchWithAccount = async (acc: string) => {
    const filters = {
      startDate,
      endDate,
      customerAccount: acc,
      page: 1,
      pageSize,
    };

    await fetchUserBetResultsbyDate(filters);
    await fetchAgentsAndSubAgentbyDate(filters);
    await fetchMembersBetsbyDate(filters);
  };

  const handleSearch = async (
    startDate: string,
    endDate: string,
    commonPage: number | undefined,
    commonPageSize: number | undefined
  ) => {
    setStartDate(startDate);
    setEndDate(endDate);
    let parseVal;
    if (customerAccount === "") {
      const value = localStorage.getItem("loginUser");
      parseVal = value ? JSON.parse(value).account : null;
      setCustomerAccount(parseVal);
    }
    const filters = {
      startDate,
      endDate,
      customerAccount: customerAccount === "" ? parseVal : customerAccount,
      page: commonPage,
      pageSize: commonPageSize,
    };
    await fetchUserBetResultsbyDate(filters);
    await fetchAgentsAndSubAgentbyDate(filters);
    await fetchMembersBetsbyDate(filters);
  };
  const handlePageChange = async (page: number) => {
    setCodePage(page);
    const finalStartStr = startDate;
    const finalEndStr = endDate;
    await handleSearch(finalStartStr, finalEndStr, page, pageSize);
  };
  const handleLimitChange = async (limit: number) => {
    setPageSize(limit);
    setCodePage(1);
    const finalStartStr = startDate;
    const finalEndStr = endDate;
    await handleSearch(finalStartStr, finalEndStr, 1, limit);
  };
  const handleExport = () => console.log("Excel Export Function.");

  const agentMemberColumns: ColumnDef<AgentMemberResult>[] = [
    { accessorKey: "total_amount", header: "总投注额" },
    { accessorKey: "valid_amount", header: "有效投注额" },
    {
      accessorKey: "wash_code_amount",
      header: "洗码额",
    },
    {
      accessorKey: "win_lose",
      header: "输赢",
      cell: ({ row }) => {
        const win_lose =
          row.original.win_total_amount - row.original.lose_total_amount;
        return win_lose;
      },
    },
    {
      accessorKey: "wash_code_payment",
      header: "洗码款",
    },
    {
      accessorKey: "total_win_lose",
      header: "总输赢",
      cell: ({ row }) => {
        const win_lose =
          row.original.win_total_amount - row.original.lose_total_amount;
        return win_lose;
      },
    },
  ];
  const agentSubAgentColumns: ColumnDef<AgentSubAngentResults>[] = [
    { accessorKey: "manager_account", header: "帐号" },
    { accessorKey: "manager_name", header: "真实姓名" },
    { accessorKey: "total_amount", header: "总下注" },
    { accessorKey: "valid_amount", header: "有效投注" },
    {
      accessorKey: "win_lose",
      header: "玩家输赢",
      cell: ({ row }) => {
        const win_lose =
          row.original.win_total_amount - row.original.lose_total_amount;
        return win_lose;
      },
    },
    {
      accessorKey: "total_win_lose",
      header: "实际输赢",
      cell: ({ row }) => {
        const win_lose =
          row.original.win_total_amount - row.original.lose_total_amount;
        return win_lose;
      },
    },
    {
      id: "actions",
      header: "下级查看",
      cell: ({ row }) => {
        const account = row.original.manager_account;
        const inputAccount = (customerAccount || "").trim();
        if (inputAccount !== "" && account === inputAccount) {
          return null;
        }
        return (
          <Button
            variant="success"
            size="sm"
            onClick={() => {
              setCustomerAccount(account);
              handleSearchWithAccount(account);
            }}
          >
            下级代理
          </Button>
        );
      },
    },
  ];
  const membersBetsColumns: ColumnDef<MembersBets>[] = [
    { accessorKey: "member_account_name", header: "帐号" },
    { accessorKey: "member_name", header: "真实姓名" },
    { accessorKey: "total_amount", header: "总下注" },
    { accessorKey: "valid_amount", header: "有效投注" },
    {
      accessorKey: "win_lose",
      header: "玩家输赢",
      cell: ({ row }) => {
        const win_lose =
          row.original.win_total_amount - row.original.lose_total_amount;
        return win_lose;
      },
    },
    {
      accessorKey: "total_win_lose",
      header: "实际输赢",
      cell: ({ row }) => {
        const win_lose =
          row.original.win_total_amount - row.original.lose_total_amount;
        return win_lose;
      },
    },
  ];
  return (
    <div>
      <div>
        <CommonSearchPanel
          onSearch={handleSearch}
          onExport={handleExport}
          initFlg={true}
          commonPage={codePage}
          commonPageSize={pageSize}
        >
          <div className="filter-item">
            <label className="filter-label">代理帐号</label>
            <input
              className="filter-input"
              value={customerAccount}
              onChange={(e) => {
                setCustomerAccount(e.target.value);
              }}
            />
          </div>
        </CommonSearchPanel>
      </div>
      <div className="mt-3">
        <DataTable
          columns={agentMemberColumns}
          data={agentMemberResults}
          title="合計(下一级代理与直系下级会员合计)"
        />
      </div>
      <div className="mt-3">
        <DataTable
          columns={agentSubAgentColumns}
          data={agentSubAgentResult}
          title="汇总报表"
        />
      </div>
      <div className="sticky bottom-0 bg-white border-t p-4 flex justify-between items-center">
        <BasePagination
          currentPage={codePage}
          totalItems={totalItems}
          initialLimit={pageSize}
          onPageChange={handlePageChange}
          onLimitChange={handleLimitChange}
        />
      </div>
      <div className="mt-3">
        <DataTable
          columns={membersBetsColumns}
          data={membersBetsResult}
          title="直系下级会员"
        />
      </div>
      <div className="sticky bottom-0 bg-white border-t p-4 flex justify-between items-center">
        <BasePagination
          currentPage={codePage}
          totalItems={totalItems}
          initialLimit={pageSize}
          onPageChange={handlePageChange}
          onLimitChange={handleLimitChange}
        />
      </div>
    </div>
  );
};

export default SummaryReport;
