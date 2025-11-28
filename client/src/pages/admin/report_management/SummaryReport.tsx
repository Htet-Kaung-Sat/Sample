import {
  getAgentsAndSubAgentbyDate,
  getMembersBetsbyDate,
  getUserBetResultsbyDate,
} from "@/api/admin/betResult";
import DataTable from "@/components/shared/DataTable";
import { DatePicker } from "@/components/shared/DatePicker";
import InputField from "@/components/shared/InputField";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Icons } from "@/components/ui/icons";
import { useLoading } from "@/contexts/LoadingContext";
import type {
  AgentMemberResult,
  AgentSubAngentResults,
  MembersBets,
} from "@/types";
import { Tabs, TabsList, TabsTrigger } from "@radix-ui/react-tabs";
import { ColumnDef } from "@tanstack/react-table";
import { AxiosError } from "axios";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

const format = (d: Date) => d.toISOString().split("T")[0];
const today = () => format(new Date());
const yesterday = () => format(new Date(Date.now() - 86400000));
const startOfWeek = () =>
  format(new Date(Date.now() - (new Date().getDay() - 1) * 86400000));
const startOfLastWeek = () =>
  format(new Date(Date.now() - (new Date().getDay() + 6) * 86400000));
const endOfLastWeek = () =>
  format(new Date(Date.now() - new Date().getDay() * 86400000));
const startOfMonth = () =>
  format(new Date(new Date().getFullYear(), new Date().getMonth(), 1));

const SummaryReport = () => {
  const [agentMemberResults, setAgentMemberResults] = useState<
    AgentMemberResult[]
  >([]);
  const [agentSubAgentResult, setAgentSubAgentResult] = useState<
    AgentSubAngentResults[]
  >([]);
  const [membersBetsResult, setMembersBetsResult] = useState<MembersBets[]>([]);
  const { isLoading, setIsLoading } = useLoading();
  type FormValues = {
    account: string;
    startDate: string;
    endDate: string;
  };
  const {
    register,
    setValue,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      startDate: "",
      endDate: "",
      account: "",
    },
  });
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
    } catch (error) {
      console.error("Error fetching Members Bets byDate", error);
      toast.error("Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };
  const onSubmit = async (data: FormValues) => {
    try {
      await fetchUserBetResultsbyDate(data);
      await fetchAgentsAndSubAgentbyDate(data);
      await fetchMembersBetsbyDate(data);
    } catch (err) {
      const error = err as AxiosError;
      console.error("Error", error);
      toast.error("Please review the errors.");
      setIsLoading(false);
    }
  };
  const handleViewSubAgent = (account: string) => {
    const startDate = watch("startDate");
    const endDate = watch("endDate");
    setValue("account", account);
    onSubmit({
      account,
      startDate,
      endDate,
    });
  };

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
        return (
          <Button
            variant="success"
            size="sm"
            onClick={() => handleViewSubAgent(account)}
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
      <Card className="max-w-4xl w-full p-4">
        <CardContent>
          <div className="max-w-sm flex justify-center mb-1">
            <Tabs defaultValue="none">
              <TabsList className="flex gap-2 bg-gray-100 p-1 rounded-lg">
                <TabsTrigger
                  value="yesterday"
                  onClick={() => {
                    setValue("startDate", yesterday());
                    setValue("endDate", yesterday());
                  }}
                  className="px-4 py-2 text-base font-medium rounded-md
                 data-[state=active]:bg-blue-600 data-[state=active]:text-white
                 hover:bg-blue-100 transition"
                >
                  昨天
                </TabsTrigger>
                <TabsTrigger
                  value="today"
                  onClick={() => {
                    setValue("startDate", today());
                    setValue("endDate", today());
                  }}
                  className="px-4 py-2 text-base font-medium rounded-md
                 data-[state=active]:bg-blue-600 data-[state=active]:text-white
                 hover:bg-blue-100 transition"
                >
                  今天
                </TabsTrigger>
                <TabsTrigger
                  value="lastweek"
                  onClick={() => {
                    setValue("startDate", startOfLastWeek());
                    setValue("endDate", endOfLastWeek());
                  }}
                  className="px-4 py-2 text-base font-medium rounded-md
                 data-[state=active]:bg-blue-600 data-[state=active]:text-white
                 hover:bg-blue-100 transition"
                >
                  上周
                </TabsTrigger>
                <TabsTrigger
                  value="thisweek"
                  onClick={() => {
                    setValue("startDate", startOfWeek());
                    setValue("endDate", today());
                  }}
                  className="px-4 py-2 text-base font-medium rounded-md
                 data-[state=active]:bg-blue-600 data-[state=active]:text-white
                 hover:bg-blue-100 transition"
                >
                  本周
                </TabsTrigger>
                <TabsTrigger
                  value="thismonth"
                  onClick={() => {
                    setValue("startDate", startOfMonth());
                    setValue("endDate", today());
                  }}
                  className="px-4 py-2 text-base font-medium rounded-md
                 data-[state=active]:bg-blue-600 data-[state=active]:text-white
                 hover:bg-blue-100 transition"
                >
                  本月
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          <fieldset disabled={isLoading}>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
              <div className="flex gap-4 items-center">
                <div className="w-full">
                  <DatePicker
                    label="从"
                    value={watch("startDate")}
                    onChange={(v) => setValue("startDate", v)}
                  />
                </div>
                <div>
                  <Icons.circleArrowRight className="mt-5" />
                </div>
                <div className="w-full">
                  <DatePicker
                    label="到"
                    value={watch("endDate")}
                    onChange={(v) => setValue("endDate", v)}
                  />
                </div>
                <div className="w-full">
                  <InputField
                    id="account"
                    label="代理帐号"
                    type="text"
                    registerProps={register("account", {
                      required: "Account is required",
                    })}
                    error={errors.account?.message}
                  />
                </div>
              </div>
              <Button variant="info" type="submit">
                <Icons.save />
                查找
              </Button>
            </form>
          </fieldset>
        </CardContent>
      </Card>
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
      <div className="mt-3">
        <DataTable
          columns={membersBetsColumns}
          data={membersBetsResult}
          title="直系下级会员"
        />
      </div>
    </div>
  );
};

export default SummaryReport;
