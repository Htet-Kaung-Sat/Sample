import { getUsers } from "@/api/admin/user";
import DataTable from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLoading } from "@/contexts/LoadingContext";
import { User } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { toast } from "sonner";

const PersonnelManagement = () => {
  const location = useLocation();
  const message = location.state?.message;
  const [users, setUsers] = useState<User[]>([]);
  const { setIsLoading } = useLoading();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(5);
  const [totalUsers, setTotalUsers] = useState(0);
  const totalPages = Math.ceil(totalUsers / pageSize);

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

  const formatDate = (isoString: string | null) => {
    if (!isoString) return "-";
    const d = new Date(isoString);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const hours = String(d.getHours()).padStart(2, "0");
    const minutes = String(d.getMinutes()).padStart(2, "0");
    const seconds = String(d.getSeconds()).padStart(2, "0");
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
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
      accessorKey: "createdAt",
      header: "状态",
      cell: ({ row }) => formatDate(row.original.createdAt),
    },
    {
      accessorKey: "updatedAt",
      header: "状态",
      cell: ({ row }) => {
        const dateStr = row.original.updatedAt;
        if (!dateStr) return "-";

        const date = new Date(dateStr);
        return format(date, "yyyy-MM-dd HH:mm:ss");
      },
    },
  ];

  const getVisiblePages = (current: number, total: number) => {
    const pages: (number | "...")[] = [];

    if (total <= 3) {
      for (let i = 1; i <= total; i++) pages.push(i);
    } else {
      pages.push(1);

      if (current > 3) pages.push("...");

      const start = Math.max(2, current - 1);
      const end = Math.min(total - 1, current + 1);
      for (let i = start; i <= end; i++) pages.push(i);

      if (current < total - 2) pages.push("...");

      pages.push(total);
    }

    return pages;
  };

  return (
    <>
      <div className="mb-4 flex items-center gap-2">
        <Select>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="帐号" className="text-black" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="accountNumber">帐号</SelectItem>
            <SelectItem value="nickname">昵称</SelectItem>
          </SelectContent>
        </Select>
        <div className="w-[350px]">
          <Input placeholder="名称" />
        </div>
      </div>
      <div>
        <div className="flex flex-row items-center gap-2 mb-4">
          <label className="mb-1 font-medium text-sm">状态</label>
          <Select>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="请选择状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="normal">正常</SelectItem>
                <SelectItem value="suspension">停权</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-row items-center gap-2 mb-4">
          <label className="mb-1 font-medium text-sm">身分</label>
          <Select>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="请选择状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="member">会员</SelectItem>
                <SelectItem value="acting">代理</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="flex flex-row items-center gap-2 mb-4">
        <div className="flex  gap-3">
          <Checkbox id="terms" />
          <Label htmlFor="terms">包含直属下线</Label>
        </div>
        <div className="flex justify-start mt-2 gap-2">
          <Button className="bg-blue-400 md:px-4 sm:py-2">查找</Button>
        </div>
      </div>
      <div className="space-y-4">
        <DataTable columns={columns} data={users} title={"人员管理"} />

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
                <PaginationLink
                  isActive={page === currentPage}
                  onClick={() =>
                    typeof page === "number" && handlePageChange(page)
                  }
                >
                  {page}
                </PaginationLink>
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
    </>
  );
};

export default PersonnelManagement;
