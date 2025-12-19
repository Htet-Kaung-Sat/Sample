import { getUsers } from "@/api/admin/user";
import BasePagination from "@/components/shared/BasePagination";
import DataTable from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { useLoading } from "@/contexts/LoadingContext";
import { User } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { Pencil } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";

const SubAccount = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const message = location.state?.message;
  const showOnceToast = useRef(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const [subAccounts, setSubAccounts] = useState<User[]>([]);
  const { setIsLoading } = useLoading();

  useEffect(() => {
    fetchLoginInfos(currentPage, pageSize);
  }, [currentPage, pageSize]);

  const fetchLoginInfos = async (page = 1, limit = pageSize) => {
    try {
      setIsLoading(true);
      const result = await getUsers({ role_name: "sub_account", page, limit });
      setSubAccounts(result.data.users);
      setTotalItems(result.data.pagination.total);
    } catch (error) {
      console.error("Error fetching subaccount", error);
      toast.error("Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (message && !showOnceToast.current) {
      showOnceToast.current = true;
      toast.success(message);
      window.history.replaceState({}, document.title);
    }
  }, [message]);

  const columns: ColumnDef<User>[] = [
    {
      accessorKey: "account",
      header: "帐号",
    },
    {
      accessorKey: "name",
      header: "姓名",
    },
    {
      accessorKey: "days_limit",
      header: "可查询天数",
    },
    {
      accessorKey: "state",
      header: "状态",
      cell: ({ row }) => {
        const isOnline = row.original.state == "online" ? true : false;
        return isOnline ? (
          <p className="font-green font-medium">上线</p>
        ) : (
          <p className="font-red font-medium">下线</p>
        );
      },
    },
    {
      id: "actions",
      header: "操作",
      cell: ({ row }) => (
        <button
          onClick={() =>
            navigate(`/admin/sub_accounts/edit/${row.original.id}`)
          }
          className="p-1 bg-blue-700 text-white rounded hover:bg-blue-600"
        >
          <Pencil size={18} />
        </button>
      ),
    },
  ];
  return (
    <>
      <Button
        variant="info"
        className="bg-[#FFE4BD]  text-black mb-2"
        onClick={() => navigate("create")}
      >
        添加子帐号
      </Button>
      <DataTable columns={columns} data={subAccounts} title="子帐号" />
      <div className="sticky bottom-0 bg-white border-t p-4 flex justify-between items-center">
        <BasePagination
          currentPage={currentPage}
          totalItems={totalItems}
          initialLimit={pageSize}
          onPageChange={(page) => setCurrentPage(page)}
          onLimitChange={(limit) => setPageSize(limit)}
        />
      </div>
    </>
  );
};

export default SubAccount;
