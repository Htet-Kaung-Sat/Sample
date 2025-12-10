import { getUsersForManagement } from "@/api/admin/user";
import BasePagination from "@/components/shared/BasePagination";
import DataTable from "@/components/shared/DataTable";
import InputField from "@/components/shared/InputField";
import SelectField from "@/components/shared/SelectField";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useLoading } from "@/contexts/LoadingContext";
import { User } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { AxiosError } from "axios";
import dayjs from "dayjs";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

const PersonnelManagement = () => {
  const { isLoading, setIsLoading } = useLoading();
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [inputFlg, setInputFlg] = useState(true);
  const [users, setUsers] = useState<User[]>([]);
  const didFetch = useRef(false);
  type FormValues = {
    name_select: string;
    account: string;
    status: string;
    role: string;
    dir_sub_flg: boolean;
  };

  useEffect(() => {
    if (!didFetch.current) {
      fetchUser({
        name_select: "",
        account: "",
        status: "",
        role: "",
        dir_sub_flg: false,
      });
      didFetch.current = true;
    }
  }, []);

  const { register, handleSubmit, control } = useForm<FormValues>({
    defaultValues: {
      name_select: "",
      account: "",
      status: "",
      role: "",
    },
  });

  const fetchUser = async (data: FormValues) => {
    setIsLoading(true);
    try {
      const res = await getUsersForManagement({
        page: currentPage,
        limit: pageSize,
        name_select: data.name_select,
        account: data.account,
        status: data.status,
        role: data.role,
        dir_sub_flg: data.dir_sub_flg,
      });
      setUsers(res.data.users);
      setTotalItems(res.data.pagination.total);
      setIsLoading(false);
      toast.success(res.message);
    } catch (err: unknown) {
      const error = err as AxiosError;
      toast.error(error.message);
      setIsLoading(false);
    }
  };

  const handleNameSelectChange = (value: string) => {
    if (!value) {
      setInputFlg(true);
    } else {
      setInputFlg(false);
    }
  };

  const columns: ColumnDef<User>[] = [
    { accessorKey: "serial_number", header: "编号" },
    { accessorKey: "level", header: "[层级] 身分" },
    { accessorKey: "account", header: "帐号" },
    { accessorKey: "nick_name", header: "昵称" },
    {
      accessorKey: "status",
      header: "状态",
      cell: ({ row }) => {
        const isOnline = row.original.status == "normal" ? true : false;
        return isOnline ? (
          <p className="text-green-500 font-medium">正常</p>
        ) : (
          <p className="text-red-500 font-medium">停权</p>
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
      <fieldset disabled={isLoading}>
        <form onSubmit={handleSubmit(fetchUser)}>
          <div className="mb-4 flex items-center gap-2">
            <SelectField
              id="name_select"
              label=""
              placeholder="请选择状态"
              options={[
                { value: "account", label: "帐号" },
                { value: "nick_name", label: "昵称" },
              ]}
              required={false}
              register={register("name_select")}
              onChange={(value) => handleNameSelectChange(value)}
            />
            <InputField
              id="account"
              label=""
              placeholder="名称"
              type="text"
              required={false}
              registerProps={register("account")}
              disabled={inputFlg}
            />
          </div>
          <div>
            <div className="flex flex-row items-center gap-2 mb-4">
              <SelectField
                id="status"
                label="状态"
                options={[
                  { value: "", label: "请选择状态" },
                  { value: "normal", label: "正常" },
                  { value: "suspension", label: "停权" },
                ]}
                required={false}
                register={register("status")}
              />
            </div>
            <div className="flex flex-row items-center gap-2 mb-4">
              <SelectField
                id="role"
                label="身分"
                options={[
                  { value: "", label: "请选择状态" },
                  { value: "member", label: "会员" },
                  { value: "agent", label: "代理" },
                ]}
                required={false}
                register={register("role")}
              />
            </div>
          </div>
          <div className="flex flex-row items-center gap-2 mb-4">
            <div className="flex  gap-3">
              <Controller
                name="dir_sub_flg"
                control={control}
                render={({ field }) => (
                  <Checkbox
                    id="dir_sub_flg"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
              <Label htmlFor="dir_sub_flg">包含直属下线</Label>
            </div>
            <div className="flex justify-start mt-2 gap-2">
              <Button className="bg-blue-400 md:px-4 sm:py-2" type="submit">
                查找
              </Button>
            </div>
          </div>
        </form>
      </fieldset>
      <div className="space-y-4">
        <DataTable columns={columns} data={users} title={"人员管理"} />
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
    </div>
  );
};

export default PersonnelManagement;
