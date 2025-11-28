import { useEffect, useState } from "react";
import BasePagination from "@/components/shared/BasePagination";
import AgentTree from "@/components/shared/AgentTree ";
import { Button } from "@/components/ui/button";
import { Agent } from "@/types";
import DataTable from "@/components/shared/DataTable";
import ActionDropdown from "@/components/shared/ActionDropdown";
import { useLoading } from "@/contexts/LoadingContext";
import DeleteDialog from "@/components/shared/DeleteDialog";
import { toast } from "sonner";
import { ColumnDef } from "@tanstack/react-table";
import { getAgents } from "@/api/admin/user";
interface User {
  id: number;
  account: string;
  password?: string;
}

const Acting = () => {
  const stored = localStorage.getItem("loginUser");
  const loginUser: User | null = stored ? JSON.parse(stored) : null;
  const [account, setAccount] = useState(loginUser ? loginUser.account : "");
  const [openDialog, setOpenDialog] = useState(false);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const { setIsLoading } = useLoading();
  
  useEffect(() => {
    if (account) fetchAgents();
  },  [pageSize, currentPage, account]);

  const fetchAgents = async () => {
    try {
      setIsLoading(true);
      if (loginUser) {
        const res = await getAgents({
            page: currentPage,
            limit: pageSize,
            account: account,
          });
        setAgents(res.data.users);
        setTotalItems(res.data.pagination.total);
      }
    } catch (error) {
      console.error("Fetch Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    toast.success("Successfully deleted.");
    setOpenDialog(false);
  };

  const columns: ColumnDef<Agent>[] = [
    {
      accessorKey: "name",
      header: "代理名称",
    },
    {
      accessorKey: "nickname",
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
      accessorKey: "remain_amount",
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
    },
    {
      id: "actions",
      header: "操作",
      cell: () => {
        return (
          <ActionDropdown
            onDelete={() => {
              setOpenDialog(true);
            }}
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
      <DeleteDialog
        open={openDialog}
        onOpenChange={setOpenDialog}
        onConfirm={handleConfirmDelete}
      />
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

export default Acting;