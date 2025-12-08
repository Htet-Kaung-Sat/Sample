import { getUsers } from "@/api/admin/user";
import AgentTree from "@/components/shared/AgentTree ";
import BasePagination from "@/components/shared/BasePagination";
import DataTable from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { useLoading } from "@/contexts/LoadingContext";
import { User } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const MemberPage = () => {
  const stored = localStorage.getItem("loginUser");
  const loginUser: User | null = stored ? JSON.parse(stored) : null;
  const [account] = useState(loginUser ? loginUser.account : "");
  const [members, setMembers] = useState<User[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const { setIsLoading } = useLoading();
  const navigate = useNavigate();

  useEffect(() => {
    if (account) fetchMembers();
  }, [pageSize, currentPage, account]);

  const fetchMembers = async () => {
    try {
      setIsLoading(true);
      if (loginUser) {
        const res = await getUsers({
          page: currentPage,
          limit: pageSize,
          creator_account: account,
          role_name: "member",
        });
        setMembers(res.data.users);
        setTotalItems(res.data.pagination.total);
      }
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
      accessorKey: "account",
      header: "帐号",
    },
    {
      accessorKey: "name",
      header: "姓名",
    },
    {
      accessorKey: "balance",
      header: "馀额",
    },
    {
      accessorKey: "code_type",
      header: "洗码设置",
      cell: ({ row }) => row.original.code_type ?? "-",
    },
    {
      accessorKey: "status",
      header: "显示洗码",
      cell: ({ row }) => row.original.status ?? "-",
    },
    {
      accessorKey: "state",
      header: "状态",
    },
    {
      id: "actions",
      header: "操作",
      cell: ({ row }) => {
        const handleAction = (e: React.ChangeEvent<HTMLSelectElement>) => {
          const value = e.target.value;

          switch (value) {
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

          e.target.value = "";
        };
        return (
          <select
            className="border rounded px-2 py-1"
            defaultValue=""
            onChange={handleAction}
          >
            <option value="" disabled>
              操作
            </option>
            <option value="topup">充值</option>
            <option value="changestatus">修改状态</option>
            <option value="changepassword">修改密码</option>
            <option value="cardlimit">限红配置</option>
            <option value="cardlimit">自动结算洗码</option>
            <option value="cardlimit">自动结算返点</option>
            <option value="changenickname">修改昵称</option>
          </select>
        );
      },
    },
  ];

  return (
    <div className="relative min-h-[400px]">
      <Button variant="info"> 导出 Excel </Button>
      <div className="overflow-x-auto max-h-[500px]">
        <DataTable columns={columns} data={members} />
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
      <AgentTree />
    </div>
  );
};

export default MemberPage;
