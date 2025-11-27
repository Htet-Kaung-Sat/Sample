import { getUsers } from "@/api/admin/user";
import DataTable from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { useLoading } from "@/contexts/LoadingContext";
import { User } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";

const Member = () => {
  const location = useLocation();
  const message = location.state?.message;
  const [users, setUsers] = useState<User[]>([]);
  const { setIsLoading } = useLoading();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(5);
  const [totalUsers, setTotalUsers] = useState(0);
  const totalPages = Math.max(1, Math.ceil(totalUsers / pageSize));

  const navigate = useNavigate();

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (message) {
      toast.success(message);
      window.history.replaceState({}, document.title);
    }
  }, [message]);

  const fetchUsers = async (page = currentPage, limit = pageSize) => {
    try {
      setIsLoading(true);
      const result = await getUsers(page, limit);
      setUsers(result.data.users);
      setTotalUsers(result.data.pagination?.total ?? 0);
    } catch (error) {
      console.error("Error fetching users", error);
      toast.error("Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePageChange = (page: number) => {
    if (page === currentPage) return;
    setCurrentPage(page);
    fetchUsers(page, pageSize);
  };

  const columns: ColumnDef<User>[] = [
    { accessorKey: "id", header: "ID" },
    { accessorKey: "name", header: "姓名" },
    { accessorKey: "account", header: "帐号" },
    { accessorKey: "balance", header: "馀额" },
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
    { accessorKey: "state", header: "状态" },
    {
      id: "actions",
      header: "操作",
      cell: () => {
        return (
          <select className="border rounded px-2 py-1" defaultValue="">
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
  const getVisiblePages = (current: number, total: number) => {
    const pages: (number | "...")[] = [];
    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);

    if (total <= 3) {
      for (let i = 1; i <= total; i++) pages.push(i);
      return pages;
    }
    pages.push(1);
    if (current > 3) pages.push("...");
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    if (current < total - 2) pages.push("...");
    pages.push(total);

    return pages;
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-start mt-2 gap-2">
        <Button
          className="bg-blue-400 sm:px-4 sm:py-2"
          onClick={() => navigate("create")}
        >
          导出 Excel
        </Button>
      </div>

      <DataTable columns={columns} data={users} />

      <Pagination className="mt-4">
        <PaginationPrevious
          className={currentPage === 1 ? "opacity-50 cursor-not-allowed" : ""}
          onClick={() => {
            if (currentPage > 1) handlePageChange(currentPage - 1);
          }}
        />

        <PaginationContent>
          {getVisiblePages(currentPage, totalPages).map((page, i) => (
            <PaginationItem key={i}>
              {page === "..." ? (
                <span className="px-2">…</span>
              ) : (
                <PaginationLink
                  isActive={page === currentPage}
                  onClick={() => handlePageChange(page as number)}
                >
                  {page}
                </PaginationLink>
              )}
            </PaginationItem>
          ))}
        </PaginationContent>

        <PaginationNext
          className={
            currentPage === totalPages ? "opacity-50 cursor-not-allowed" : ""
          }
          onClick={() => {
            if (currentPage < totalPages) handlePageChange(currentPage + 1);
          }}
        />
      </Pagination>
    </div>
  );
};

export default Member;
