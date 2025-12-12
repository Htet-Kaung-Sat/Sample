import { getUsers } from "@/api/admin/user";
import AgentTree from "@/components/shared/AgentTree ";
import BasePagination from "@/components/shared/BasePagination";
import DataTable from "@/components/shared/DataTable";
import SelectField from "@/components/shared/SelectField";
import { Button } from "@/components/ui/button";
import { useLoading } from "@/contexts/LoadingContext";
import { User } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const Acting = () => {
  const stored = localStorage.getItem("loginUser");
  const loginUser: User | null = stored ? JSON.parse(stored) : null;
  const [agents, setAgents] = useState<User[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [actionSelectedMap, setActionSelectedMap] = useState<
    Record<number, string>
  >({});

  const { actions, setIsLoading } = useLoading();
  const navigate = useNavigate();

  const handleAgentSearch = async (
    account: string,
    commonPage?: number | undefined,
    commonPageSize?: number | undefined
  ) => {
    try {
      setIsLoading(true);
      const res = await getUsers({
        page: commonPage,
        limit: commonPageSize,
        creator_account: account ? account : loginUser?.account,
        role_name: "agent",
        totalBalance: true,
      });
      setAgents(res.data.users);
      setTotalItems(res.data.pagination.total);
    } catch (error) {
      console.error("Fetch Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const columns: ColumnDef<User>[] = [
    {
      accessorKey: "id",
      header: "ID",
    },
    {
      accessorKey: "name",
      header: "代理名称",
    },
    {
      accessorKey: "nick_name",
      header: "昵称",
    },
    {
      accessorKey: "limit",
      header: "限红",
    },
    {
      accessorKey: "account_for",
      header: "占成",
    },
    {
      accessorKey: "balance",
      header: "馀额",
    },
    {
      accessorKey: "total_balance",
      header: "总馀额",
    },
    {
      accessorKey: "ratio",
      header: "洗码比例",
    },
    {
      accessorKey: "status",
      header: "状态",
      cell: ({ row }) => {
        const isOnline = row.original.status == "normal" ? true : false;
        return isOnline ? (
          <p className="font-green font-medium">正常</p>
        ) : (
          <p className="font-red font-medium">停权</p>
        );
      },
    },
    {
      id: "actions",
      header: "操作",
      cell: ({ row }) => {
        const handleActionChange = (newValue: string) => {
          switch (newValue) {
            case "topup":
              navigate(`/admin/member/topup?id=${row.original.id}`);
              break;
            case "changestatus":
              navigate(`/admin/member/modify_status?id=${row.original.id}`);
              break;
            case "changepassword":
              navigate(
                `/admin/member/user_change_password?id=${row.original.id}`
              );
              break;
            case "cardlimit":
              navigate(`/admin/member/red_limit_config?id=${row.original.id}`);
              break;
            case "changenickname":
              navigate(`/admin/member/update_nickname?id=${row.original.id}`);
              break;
            default:
              break;
          }
        };

        return (
          <SelectField
            id={`actions-${row.original.id}`}
            value={actionSelectedMap[row.original.id] || ""}
            onChange={(newValue) => {
              setActionSelectedMap((prev) => ({
                ...prev,
                [row.original.id]: newValue,
              }));
              handleActionChange(newValue);
            }}
            options={actions.map((d) => ({
              value: String(d.id),
              label: d.name ?? "",
            }))}
            required={false}
            selectWidth="w-40"
            placeholder="操作"
          />
        );
      },
    },
  ];

  return (
    <div className="relative min-h-[400px]">
      <Button variant="info"> 导出 Excel </Button>
      <div className="overflow-x-auto max-h-[500px]">
        <DataTable columns={columns} data={agents} />
      </div>
      <div className="sticky bottom-0 bg-white border-t p-4 flex justify-between items-center">
        <BasePagination
          currentPage={currentPage}
          totalItems={totalItems}
          initialLimit={pageSize}
          onPageChange={(page) => setCurrentPage(page)}
          onLimitChange={(limit) => setPageSize(limit)}
        />
      </div>
      <AgentTree
        onSearch={handleAgentSearch}
        commonPage={currentPage}
        commonPageSize={pageSize}
      />
    </div>
  );
};

export default Acting;
