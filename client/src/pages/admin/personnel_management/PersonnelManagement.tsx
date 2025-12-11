import { getRoles } from "@/api/admin/role";
import { getUsers } from "@/api/admin/user";
import BasePagination from "@/components/shared/BasePagination";
import DataTable from "@/components/shared/DataTable";
import InputField from "@/components/shared/InputField";
import SelectField from "@/components/shared/SelectField";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useLoading } from "@/contexts/LoadingContext";
import { Role, User } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { AxiosError } from "axios";
import dayjs from "dayjs";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

const PersonnelManagement = () => {
  const { setIsLoading } = useLoading();
  const stored = localStorage.getItem("loginUser");
  const loginUser: User | null = stored ? JSON.parse(stored) : null;
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [nameAccount, setNameAccount] = useState<string>("account");
  const [name, setName] = useState<string>("");
  const [status, setStatus] = useState<string>("");
  const [role, setRole] = useState<string>("");
  const [roles, setRoles] = useState<Role[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const didFetch = useRef(false);
  const nameAccounts = [
    { id: "account", name: "帐号" },
    { id: "nick_name", name: "昵称" },
  ];
  const statusData = [
    { id: "", name: "请选择状态" },
    { id: "normal", name: "正常" },
    { id: "suspension", name: "停权" },
  ];
  useEffect(() => {
    if (!didFetch.current) {
      fetchRoles();
      handleSearchClick();
      didFetch.current = true;
    }
  }, []);
  useEffect(() => {
    if (!didFetch.current) {
      handleSearchClick();
      didFetch.current = true;
    }
  }, [currentPage, pageSize]);

  const fetchRoles = async () => {
    try {
      const result = await getRoles({
        roleNames: "agent, member",
        order: "id:ASC",
      });
      setRoles(result.data.roles || []);
    } catch (error) {
      toast.error("Something went wrong.");
      console.error("Failed to fetch roles", error);
    }
  };

  const handleSearchClick = async () => {
    setIsLoading(true);
    try {
      const res = await getUsers({
        page: currentPage,
        limit: pageSize,
        nameAccount: nameAccount,
        name: name,
        status: status,
        role: role,
        include: "role",
        allHierarchy: loginUser?.account,
        order: "id:DESC",
      });
      setUsers(res.data.users);
      setTotalItems(res.data.pagination.total);
      setIsLoading(false);
    } catch (err: unknown) {
      const error = err as AxiosError;
      toast.error(error.message);
      setIsLoading(false);
    }
  };

  const columns: ColumnDef<User>[] = [
    { accessorKey: "id", header: "编号" },
    {
      accessorKey: "level",
      header: "[层级] 身分",
      cell: ({ row }) => {
        return (
          <span>
            [{row.original.level}]{row.original.role.chinese_name}
          </span>
        );
      },
    },
    { accessorKey: "account", header: "帐号" },
    { accessorKey: "nick_name", header: "昵称" },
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
      accessorKey: "balance",
      header: "金额",
    },
    {
      accessorKey: "createdAt",
      header: "创建时间",
      cell: ({ row }) =>
        dayjs(row.original.createdAt).format("YYYY-MM-DD HH:mm:ss"),
    },
    {
      accessorKey: "updatedAt",
      header: "更新时间",
      cell: ({ row }) =>
        dayjs(row.original.updatedAt).format("YYYY-MM-DD HH:mm:ss"),
    },
  ];

  return (
    <div>
      <div className="mb-4 flex items-center gap-2">
        <SelectField
          id="name_account"
          required={false}
          value={nameAccount}
          onChange={(newValue) => setNameAccount(newValue)}
          options={nameAccounts.map((d) => ({
            value: String(d.id),
            label: d.name,
          }))}
          selectWidth="w-full"
        />
        <InputField
          id="account"
          label=""
          labelWidth=""
          inputWidth="w-50"
          defaultValue={name}
          required={false}
          onChange={(e) => {
            setName(e.target.value);
          }}
          placeholder="名称"
        />
      </div>
      <div>
        <div className="flex flex-row items-center gap-2 mb-4">
          <div className="mr-6">
            <SelectField
              id="status"
              label="状态"
              required={false}
              value={status}
              labelWidth=""
              selectWidth="w-50"
              onChange={(newValue) => setStatus(newValue)}
              options={statusData.map((d) => ({
                value: String(d.id),
                label: d.name,
              }))}
            />
          </div>
          <div>
            <SelectField
              id="role"
              label="身分"
              required={false}
              value={role}
              labelWidth=""
              selectWidth="w-50"
              onChange={(newValue) => setRole(newValue)}
              options={roles.map((d) => ({
                value: d.id,
                label: d.chinese_name,
              }))}
              placeholder="请选择状态"
            />
          </div>
        </div>
      </div>
      <div className="flex flex-row items-center gap-2 mb-4">
        <div className="flex  gap-3">
          <Checkbox id="dir_sub_flg" />
          <Label htmlFor="dir_sub_flg">包含直属下线</Label>
        </div>
        <div className="flex justify-start mt-1 gap-2">
          <Button
            className="bg-blue-400 md:px-4 sm:py-2"
            onClick={() => {
              handleSearchClick();
            }}
          >
            查找
          </Button>
        </div>
      </div>
      <div className="space-y-4">
        <DataTable columns={columns} data={users} title={"人员管理"} />
      </div>
      <div className="sticky bottom-0 bg-white border-t p-4 flex justify-between items-center">
        <BasePagination
          currentPage={currentPage}
          totalItems={totalItems}
          initialLimit={pageSize}
          onPageChange={(page) => {
            setCurrentPage(page);
            didFetch.current = false;
          }}
          onLimitChange={(limit) => {
            setPageSize(limit);
            didFetch.current = false;
          }}
        />
      </div>
    </div>
  );
};

export default PersonnelManagement;
