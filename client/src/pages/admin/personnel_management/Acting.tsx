import ActionDropdown from "@/components/shared/ActionDropdown";
import BasePagination from "@/components/shared/BasePagination";
import DataTable from "@/components/shared/DataTable";
import DeleteDialog from "@/components/shared/DeleteDialog";
import { Button } from "@/components/ui/button";
import { Account } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { toast } from "sonner";

const Acting = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const accounts = useMemo<Account[]>(
    () => [
      {
        id: 1,
        name: "代理A",
        nickname: "小明",
        limit: "10-5000",
        account_for: "10%",
        remain_amount: 1200,
        total_balance: 5000,
        ratio: "0.9%",
        status: "Active",
      },
      {
        id: 2,
        name: "代理B",
        nickname: "小红",
        limit: "20-10000",
        account_for: "15%",
        remain_amount: 3000,
        total_balance: 12000,
        ratio: "1%",
        status: "Inactive",
      },
      {
        id: 3,
        name: "代理C",
        nickname: "小刚",
        limit: "50-20000",
        account_for: "12%",
        remain_amount: 8000,
        total_balance: 25000,
        ratio: "0.8%",
        status: "Active",
      },
      {
        id: 3,
        name: "代理C",
        nickname: "小刚",
        limit: "50-20000",
        account_for: "12%",
        remain_amount: 8000,
        total_balance: 25000,
        ratio: "0.8%",
        status: "Active",
      },
      {
        id: 3,
        name: "代理C",
        nickname: "小刚",
        limit: "50-20000",
        account_for: "12%",
        remain_amount: 8000,
        total_balance: 25000,
        ratio: "0.8%",
        status: "Active",
      },
      {
        id: 3,
        name: "代理C",
        nickname: "小刚",
        limit: "50-20000",
        account_for: "12%",
        remain_amount: 8000,
        total_balance: 25000,
        ratio: "0.8%",
        status: "Active",
      },
      {
        id: 3,
        name: "代理C",
        nickname: "小刚",
        limit: "50-20000",
        account_for: "12%",
        remain_amount: 8000,
        total_balance: 25000,
        ratio: "0.8%",
        status: "Active",
      },
      {
        id: 3,
        name: "代理C",
        nickname: "小刚",
        limit: "50-20000",
        account_for: "12%",
        remain_amount: 8000,
        total_balance: 25000,
        ratio: "0.8%",
        status: "Active",
      },
      {
        id: 3,
        name: "代理C",
        nickname: "小刚",
        limit: "50-20000",
        account_for: "12%",
        remain_amount: 8000,
        total_balance: 25000,
        ratio: "0.8%",
        status: "Active",
      },
      {
        id: 3,
        name: "代理C",
        nickname: "小刚",
        limit: "50-20000",
        account_for: "12%",
        remain_amount: 8000,
        total_balance: 25000,
        ratio: "0.8%",
        status: "Active",
      },
      {
        id: 3,
        name: "代理C",
        nickname: "小刚",
        limit: "50-20000",
        account_for: "12%",
        remain_amount: 8000,
        total_balance: 25000,
        ratio: "0.8%",
        status: "Active",
      },
      {
        id: 3,
        name: "代理C",
        nickname: "小刚",
        limit: "50-20000",
        account_for: "12%",
        remain_amount: 8000,
        total_balance: 25000,
        ratio: "0.8%",
        status: "Active",
      },
      {
        id: 3,
        name: "代理C",
        nickname: "小刚",
        limit: "50-20000",
        account_for: "12%",
        remain_amount: 8000,
        total_balance: 25000,
        ratio: "0.8%",
        status: "Active",
      },
    ],
    []
  );
  const [currentPage, setCurrentPage] = useState(1);

  const pageSize = 5;
  const totalItems = accounts.length;
  const start = (currentPage - 1) * pageSize;
  const end = start + pageSize;
  const paginatedData = accounts.slice(start, end);

  const handleConfirmDelete = async () => {
    toast.success("Successfully deleted.");
    setOpenDialog(false);
  };

  const columns: ColumnDef<Account>[] = [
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
    <div className="space-y-4 mt-3">
      <Button variant="info"> 导出 Excel </Button>
      <DataTable columns={columns} data={paginatedData} />
      <DeleteDialog
        open={openDialog}
        onOpenChange={setOpenDialog}
        onConfirm={handleConfirmDelete}
      />
      <BasePagination
        currentPage={currentPage}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};

export default Acting;
