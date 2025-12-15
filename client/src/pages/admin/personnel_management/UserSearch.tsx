import { getUsers } from "@/api/admin/user";
import BasePagination from "@/components/shared/BasePagination";
import DataTable from "@/components/shared/DataTable";
import InputField from "@/components/shared/InputField";
import SelectField from "@/components/shared/SelectField";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Icons } from "@/components/ui/icons";
import { useLoading } from "@/contexts/LoadingContext";
import { User } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { AxiosError } from "axios";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const UserSearch = () => {
  const stored = localStorage.getItem("loginUser");
  const loginUser: User | null = stored ? JSON.parse(stored) : null;
  const { actions, setIsLoading } = useLoading();
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [account, setAccount] = useState<string>("");
  const [creatorAccount, setCreatorAccount] = useState<string>("");
  const [users, setUsers] = useState<User[]>([]);
  const [actionSelectedMap, setActionSelectedMap] = useState<
    Record<number, string>
  >({});
  const navigate = useNavigate();

  const fetchUser = async (creator?: string | null) => {
    try {
      setIsLoading(true);
      const payload = {
        page: currentPage,
        limit: pageSize,
        creator_account: creator ?? creatorAccount,
        account: account,
        totalBalance: true,
        include: "role",
      };
      const res = await getUsers(payload);
      setUsers(res.data.users);
      setTotalItems(res.data.pagination.total);
      toast.success(res.message);
    } catch (err: unknown) {
      const error = err as AxiosError;
      toast.error(error.message);
      setIsLoading(false);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, [currentPage, pageSize]);

  const columns: ColumnDef<User>[] = [
    {
      accessorKey: "id",
      header: "编号",
    },
    {
      accessorKey: "role.chinese_name",
      header: "身分",
    },
    {
      accessorKey: "account",
      header: "帐号",
    },
    {
      accessorKey: "nick_name",
      header: "昵称",
      cell: ({ row }) => {
        const data = row.original.nick_name;
        return data === null || "" ? " - " : data;
      },
    },
    {
      accessorKey: "creator_account",
      header: "上级代理",
      cell: ({ row }) => {
        const data = row.original.creator_account;
        return data === null || "" ? (
          " - "
        ) : (
          <Button
            variant="outline"
            type="button"
            size="sm"
            onClick={() => {
              setCreatorAccount(data);
              fetchUser(data);
            }}
          >
            {data}
          </Button>
        );
      },
    },
    {
      accessorKey: "status",
      header: "状态",
      cell: ({ row }) => {
        const data = row.original.status;
        return data === null || "" ? (
          " - "
        ) : (
          <span
            className={data === "normal" ? "text-green-500" : "text-red-500"}
          >
            {data}
          </span>
        );
      },
    },
    {
      accessorKey: "balance",
      header: "金额",
    },
    {
      accessorKey: "total_balance",
      header: "总金额",
    },
    {
      accessorKey: "commission",
      header: "洗码比例",
      cell: ({ row }) => {
        const data = row.original.commission;
        return data === null || "" ? " - " : data;
      },
    },
    {
      accessorKey: "share",
      header: "占成",
      cell: ({ row }) => {
        const data = row.original.share;
        return data === null || "" ? " - " : data;
      },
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
    {
      accessorKey: "transfer",
      header: "转帐",
      cell: ({ row }) => {
        if (row.original.creator_account === loginUser?.account) {
          return (
            <Button variant="info" type="button" size="sm">
              <Icons.pencil />
            </Button>
          );
        } else {
          <div>
            <Icons.save />;
          </div>;
        }
      },
    },
    {
      id: "actions",
      header: "操作",
      cell: ({ row }) => {
        const data = row.original.account;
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
          <div>
            <Button
              variant="info"
              type="button"
              size="sm"
              onClick={() => {
                setCreatorAccount(data);
                fetchUser(data);
              }}
            >
              查看下级
            </Button>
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
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">User Search</h2>
      <Card className="max-w-2xl w-full p-4">
        <CardContent>
          <div className="flex gap-4">
            <div className="w-full">
              <InputField
                id="account"
                label="帳號"
                type="text"
                onChange={(e) => {
                  setAccount(e.target.value);
                }}
              />
            </div>
            <div className="w-full">
              <InputField
                id="creator_account"
                label="上級帳號"
                type="text"
                value={creatorAccount}
                onChange={(e) => {
                  setCreatorAccount(e.target.value);
                }}
              />
            </div>
          </div>
          <div>
            <Button variant="info" type="button" onClick={() => fetchUser()}>
              <Icons.save />
              Search
            </Button>
          </div>
        </CardContent>
      </Card>
      <DataTable columns={columns} data={users} title="用户搜索" />
      <BasePagination
        currentPage={currentPage}
        totalItems={totalItems}
        initialLimit={pageSize}
        onPageChange={(page) => setCurrentPage(page)}
        onLimitChange={(limit) => setPageSize(limit)}
      />
    </div>
  );
};

export default UserSearch;
