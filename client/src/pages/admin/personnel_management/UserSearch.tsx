import ActionDropdown from "@/components/shared/ActionDropdown";
import BasePagination from "@/components/shared/BasePagination";
import DataTable from "@/components/shared/DataTable";
import DeleteDialog from "@/components/shared/DeleteDialog";
import InputField from "@/components/shared/InputField";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Icons } from "@/components/ui/icons";
import { UsersSearch } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { toast } from "sonner";

const UserSearch = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const usersSearch = useMemo<UsersSearch[]>(
    () => [
      {
        serial_number: "001",
        identity: "代理",
        account: "agent001",
        nickname: "黄金代理",
        status: "上级A",
        amount: "启用",
        lump_sum: 5000,
        ratio: 12000,
        account_for: "0.9%",
        created_at: "2025-02-20 14:30:00",
        updated_at: "2025-02-25 10:15:00",
        transfer: "可转帐",
      },
      {
        serial_number: "002",
        identity: "会员",
        account: "member889",
        nickname: "小明",
        status: "agent001",
        amount: "停用",
        lump_sum: 1200,
        ratio: 3500,
        account_for: "1.2%",
        created_at: "2025-02-22 11:10:00",
        updated_at: "2025-02-25 09:50:00",
        transfer: "不可转帐",
      },
      {
        serial_number: "003",
        identity: "会员",
        account: "user777",
        nickname: "牛牛王",
        status: "agent001",
        amount: "启用",
        lump_sum: 980,
        ratio: 2500,
        account_for: "0.8%",
        created_at: "2025-02-21 08:00:00",
        updated_at: "2025-02-23 17:45:00",
        transfer: "可转帐",
      },
      {
        serial_number: "004",
        identity: "会员",
        account: "user777",
        nickname: "牛牛王",
        status: "agent001",
        amount: "启用",
        lump_sum: 980,
        ratio: 2500,
        account_for: "0.8%",
        created_at: "2025-02-21 08:00:00",
        updated_at: "2025-02-23 17:45:00",
        transfer: "可转帐",
      },
      {
        serial_number: "005",
        identity: "会员",
        account: "user777",
        nickname: "牛牛王",
        status: "agent001",
        amount: "启用",
        lump_sum: 980,
        ratio: 2500,
        account_for: "0.8%",
        created_at: "2025-02-21 08:00:00",
        updated_at: "2025-02-23 17:45:00",
        transfer: "可转帐",
      },
      {
        serial_number: "006",
        identity: "会员",
        account: "user777",
        nickname: "牛牛王",
        status: "agent001",
        amount: "启用",
        lump_sum: 980,
        ratio: 2500,
        account_for: "0.8%",
        created_at: "2025-02-21 08:00:00",
        updated_at: "2025-02-23 17:45:00",
        transfer: "可转帐",
      },
      {
        serial_number: "007",
        identity: "会员",
        account: "user777",
        nickname: "牛牛王",
        status: "agent001",
        amount: "启用",
        lump_sum: 980,
        ratio: 2500,
        account_for: "0.8%",
        created_at: "2025-02-21 08:00:00",
        updated_at: "2025-02-23 17:45:00",
        transfer: "可转帐",
      },
      {
        serial_number: "008",
        identity: "会员",
        account: "user777",
        nickname: "牛牛王",
        status: "agent001",
        amount: "启用",
        lump_sum: 980,
        ratio: 2500,
        account_for: "0.8%",
        created_at: "2025-02-21 08:00:00",
        updated_at: "2025-02-23 17:45:00",
        transfer: "可转帐",
      },
      {
        serial_number: "008",
        identity: "会员",
        account: "user777",
        nickname: "牛牛王",
        status: "agent001",
        amount: "启用",
        lump_sum: 980,
        ratio: 2500,
        account_for: "0.8%",
        created_at: "2025-02-21 08:00:00",
        updated_at: "2025-02-23 17:45:00",
        transfer: "可转帐",
      },
      {
        serial_number: "008",
        identity: "会员",
        account: "user777",
        nickname: "牛牛王",
        status: "agent001",
        amount: "启用",
        lump_sum: 980,
        ratio: 2500,
        account_for: "0.8%",
        created_at: "2025-02-21 08:00:00",
        updated_at: "2025-02-23 17:45:00",
        transfer: "可转帐",
      },
      {
        serial_number: "008",
        identity: "会员",
        account: "user777",
        nickname: "牛牛王",
        status: "agent001",
        amount: "启用",
        lump_sum: 980,
        ratio: 2500,
        account_for: "0.8%",
        created_at: "2025-02-21 08:00:00",
        updated_at: "2025-02-23 17:45:00",
        transfer: "可转帐",
      },
      {
        serial_number: "008",
        identity: "会员",
        account: "user777",
        nickname: "牛牛王",
        status: "agent001",
        amount: "启用",
        lump_sum: 980,
        ratio: 2500,
        account_for: "0.8%",
        created_at: "2025-02-21 08:00:00",
        updated_at: "2025-02-23 17:45:00",
        transfer: "可转帐",
      },
      {
        serial_number: "008",
        identity: "会员",
        account: "user777",
        nickname: "牛牛王",
        status: "agent001",
        amount: "启用",
        lump_sum: 980,
        ratio: 2500,
        account_for: "0.8%",
        created_at: "2025-02-21 08:00:00",
        updated_at: "2025-02-23 17:45:00",
        transfer: "可转帐",
      },
      {
        serial_number: "008",
        identity: "会员",
        account: "user777",
        nickname: "牛牛王",
        status: "agent001",
        amount: "启用",
        lump_sum: 980,
        ratio: 2500,
        account_for: "0.8%",
        created_at: "2025-02-21 08:00:00",
        updated_at: "2025-02-23 17:45:00",
        transfer: "可转帐",
      },
      {
        serial_number: "008",
        identity: "会员",
        account: "user777",
        nickname: "牛牛王",
        status: "agent001",
        amount: "启用",
        lump_sum: 980,
        ratio: 2500,
        account_for: "0.8%",
        created_at: "2025-02-21 08:00:00",
        updated_at: "2025-02-23 17:45:00",
        transfer: "可转帐",
      },
      {
        serial_number: "008",
        identity: "会员",
        account: "user777",
        nickname: "牛牛王",
        status: "agent001",
        amount: "启用",
        lump_sum: 980,
        ratio: 2500,
        account_for: "0.8%",
        created_at: "2025-02-21 08:00:00",
        updated_at: "2025-02-23 17:45:00",
        transfer: "可转帐",
      },
      {
        serial_number: "008",
        identity: "会员",
        account: "user777",
        nickname: "牛牛王",
        status: "agent001",
        amount: "启用",
        lump_sum: 980,
        ratio: 2500,
        account_for: "0.8%",
        created_at: "2025-02-21 08:00:00",
        updated_at: "2025-02-23 17:45:00",
        transfer: "可转帐",
      },
      {
        serial_number: "008",
        identity: "会员",
        account: "user777",
        nickname: "牛牛王",
        status: "agent001",
        amount: "启用",
        lump_sum: 980,
        ratio: 2500,
        account_for: "0.8%",
        created_at: "2025-02-21 08:00:00",
        updated_at: "2025-02-23 17:45:00",
        transfer: "可转帐",
      },
      {
        serial_number: "008",
        identity: "会员",
        account: "user777",
        nickname: "牛牛王",
        status: "agent001",
        amount: "启用",
        lump_sum: 980,
        ratio: 2500,
        account_for: "0.8%",
        created_at: "2025-02-21 08:00:00",
        updated_at: "2025-02-23 17:45:00",
        transfer: "可转帐",
      },
      {
        serial_number: "008",
        identity: "会员",
        account: "user777",
        nickname: "牛牛王",
        status: "agent001",
        amount: "启用",
        lump_sum: 980,
        ratio: 2500,
        account_for: "0.8%",
        created_at: "2025-02-21 08:00:00",
        updated_at: "2025-02-23 17:45:00",
        transfer: "可转帐",
      },
    ],
    []
  );
  const handleConfirmDelete = async () => {
    toast.success("Successfully deleted.");
    setOpenDialog(false);
  };

  const [currentPage, setCurrentPage] = useState(1);

  const pageSize = 5;
  const totalItems = usersSearch.length;
  const start = (currentPage - 1) * pageSize;
  const end = start + pageSize;
  const paginatedData = usersSearch.slice(start, end);

  const columns: ColumnDef<UsersSearch>[] = [
    {
      accessorKey: "serial_number",
      header: "编号",
    },
    {
      accessorKey: "identity",
      header: "身分",
    },
    {
      accessorKey: "account",
      header: "帐号",
    },
    {
      accessorKey: "nickname",
      header: "昵称",
    },
    {
      accessorKey: "status",
      header: "上级代理",
    },
    {
      accessorKey: "amount",
      header: "状态",
    },
    {
      accessorKey: "lump_sum",
      header: "金额",
    },
    {
      accessorKey: "ratio",
      header: "总金额",
    },
    {
      accessorKey: "account_for",
      header: "洗码比例",
    },
    {
      accessorKey: "created_at",
      header: "占成",
    },
    {
      accessorKey: "updated_at",
      header: "创建时间",
    },
    {
      accessorKey: "transfer",
      header: "转帐",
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
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">User Search</h2>
      <Card className="max-w-2xl w-full p-4">
        <CardContent>
          <fieldset>
            <form className="space-y-3">
              <div className="flex gap-4">
                <div className="w-full">
                  <InputField id="name" label="帳號" type="text" />
                </div>

                <div className="w-full">
                  <InputField id="parent\_name" label="上級帳號" type="text" />
                </div>
              </div>
              <div>
                <Button variant="info" type="submit">
                  <Icons.save />
                  Search
                </Button>
              </div>
            </form>
          </fieldset>
        </CardContent>
      </Card>
      <DataTable columns={columns} data={paginatedData} title="用户搜索" />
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

export default UserSearch;
