import { getUsers } from "@/api/admin/user";
import BasePagination from "@/components/shared/BasePagination";
import DataTable from "@/components/shared/DataTable";
import InputField from "@/components/shared/InputField";
import SelectField from "@/components/shared/SelectField";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";
import { useLoading } from "@/contexts/LoadingContext";
import { User } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { AxiosError } from "axios";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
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
  const { t, i18n } = useTranslation();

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
        onlyMemberAgent: true,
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
      header: t("us_id"),
    },
    {
      accessorKey: "role.chinese_name",
      header: t("us_role"),
    },
    {
      accessorKey: "account",
      header: t("us_account"),
    },
    {
      accessorKey: "nick_name",
      header: t("us_nickname"),
      cell: ({ row }) => {
        const data = row.original.nick_name;
        return data === null || "" ? " - " : data;
      },
    },
    {
      accessorKey: "creator_account",
      header: t("us_parent_account"),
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
      header: t("us_status"),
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
      header: t("us_amount"),
    },
    {
      accessorKey: "total_balance",
      header: t("us_total_amount"),
    },
    {
      accessorKey: "commission",
      header: t("us_wash_code_ratio"),
      cell: ({ row }) => {
        const data = row.original.commission;
        return data === null || "" ? " - " : data;
      },
    },
    {
      accessorKey: "share",
      header: t("us_share_ratio"),
      cell: ({ row }) => {
        const data = row.original.share;
        return data === null || "" ? " - " : data;
      },
    },
    {
      accessorKey: "createdAt",
      header: t("us_created_at"),
      cell: ({ row }) =>
        dayjs(row.original.createdAt).format("YYYY-MM-DD HH:mm:ss"),
    },
    {
      accessorKey: "updatedAt",
      header: t("us_updated_at"),
      cell: ({ row }) =>
        dayjs(row.original.updatedAt).format("YYYY-MM-DD HH:mm:ss"),
    },
    {
      accessorKey: "transfer",
      header: t("us_transfer"),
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
      header: t("us_operation"),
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
            case "infoupdate":
              navigate(
                `/admin/user_management/member/${row.original.id}/update_info`
              );
              break;
            default:
              break;
          }
        };
        const roleName = row.original.role;
        return (
          <div>
            <div>
              <Button
                variant="info"
                type="button"
                size="sm"
                className={roleName?.name === "member" ? "hidden " : "block"}
                onClick={() => {
                  setCreatorAccount(data);
                  fetchUser(data);
                }}
              >
                {t("us_view_subordinates")}
              </Button>
            </div>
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
                label: i18n.language === "en" ? d.id : d.name,
              }))}
              required={false}
              selectWidth="w-40"
              placeholder={t("us_select_all")}
            />
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex gap-4 w-1/2">
        <div className="w-full">
          <InputField
            id="account"
            label={t("us_account")}
            type="text"
            onChange={(e) => {
              setAccount(e.target.value);
            }}
          />
        </div>
        <div className="w-full">
          <InputField
            id="creator_account"
            label={t("us_parent_account")}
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
          {t("common_search")}
        </Button>
      </div>
      <DataTable columns={columns} data={users} title={t("us_title")} />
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
