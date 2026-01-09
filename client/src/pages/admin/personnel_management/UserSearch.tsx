import { getUsers } from "@/api/admin/user";
import BasePagination from "@/components/shared/BasePagination";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import DataTable from "@/components/shared/DataTable";
import InputField from "@/components/shared/InputField";
import SelectField from "@/components/shared/SelectField";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";
import { useLoading } from "@/contexts/LoadingContext";
import { User } from "@/types/User";
import { formatLocalDateTime } from "@/utils/DateFormat";
import { ColumnDef } from "@tanstack/react-table";
import { AxiosError } from "axios";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
type PayloadValues = User & {
  page: number;
  limit: number;
  totalBalance: boolean;
  include: string;
  onlyMemberAgent: boolean;
  order: string;
  allHierarchy?: boolean;
  user_search?: boolean;
};

const UserSearch = () => {
  const [account, setAccount] = useState<string>("");
  const [creatorAccount, setCreatorAccount] = useState<string>("");
  const [noData, setNoData] = useState<boolean>(false);
  const [users, setUsers] = useState<User[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [actionSelectedMap, setActionSelectedMap] = useState<
    Record<number, string>
  >({});
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [prohibited, setProhibited] = useState(false);
  const [illegal, setIllegal] = useState(false);
  const { actions, setIsLoading } = useLoading();
  const didFetch = useRef(false);
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isEn = i18n.language === "en";

  useEffect(() => {
    if (!didFetch.current) {
      fetchUser(account, creatorAccount, currentPage, pageSize);
      didFetch.current = true;
    }
  }, []);

  const handlePageChange = async (page: number) => {
    if (currentPage !== page) {
      setCurrentPage(page);
      await fetchUser(account, creatorAccount, page, pageSize);
    }
  };

  const handleLimitChange = async (limit: number) => {
    if (limit !== pageSize) {
      setPageSize(limit);
      setCurrentPage(1);
      await fetchUser(account, creatorAccount, 1, limit);
    }
  };

  const fetchUser = async (
    childAccount: string | null,
    parentAccount: string | null,
    page: number,
    limit: number
  ) => {
    try {
      setIsLoading(true);
      const payload: PayloadValues = {
        page: page,
        limit: limit,
        totalBalance: true,
        include: "role",
        onlyMemberAgent: true,
        order: "id:DESC",
      };
      if (!(childAccount || parentAccount)) {
        payload.allHierarchy = true;
      } else {
        payload.user_search = true;
        if (childAccount) {
          payload.account = childAccount;
        }
        if (parentAccount) {
          payload.creator_account = parentAccount;
        }
      }
      const res = await getUsers(payload);
      setUsers(res.data.users);
      setTotalItems(res.data.pagination.total);
      setIsLoading(false);
    } catch (error) {
      if (error === "prohibited") {
        setProhibited(true);
        setIsLoading(true);
        return false;
      } else {
        if (error === "illegal") {
          setIllegal(true);
          setErrorMessage(t("dialog_illegal"));
        } else if (error instanceof AxiosError) {
          if (error.response?.data?.message === "查无资料") {
            setNoData(true);
            setErrorMessage(t("no_data"));
          } else {
            setErrorMessage(error.response?.data?.message ?? String(error));
          }
        } else {
          setErrorMessage(String(error));
        }
        setErrorDialogOpen(true);
        setIsLoading(false);
      }
    }
  };

  const columns: ColumnDef<User>[] = [
    {
      accessorKey: "id",
      header: t("us_id"),
    },
    {
      accessorKey: "role.chinese_name",
      header: t("us_role"),
      cell: ({ getValue }) => {
        const data = String(getValue() || "");
        return data === "会员"
          ? t("member")
          : data === "代理"
          ? t("agent")
          : "";
      },
    },
    {
      accessorKey: "account",
      header: t("us_account"),
    },
    {
      accessorKey: "name",
      header: t("us_nickname"),
      cell: ({ row }) => {
        const data = row.original.name;
        return data === null || "" ? " - " : data;
      },
    },
    {
      accessorKey: "creator_account",
      header: t("us_parent_account"),
      cell: ({ row }) => {
        const data = row.original.creator_account;
        return data === undefined || "" ? (
          " - "
        ) : (
          <Button
            variant="outline"
            type="button"
            size="sm"
            onClick={() => {
              setCreatorAccount(data);
              fetchUser(account, data, currentPage, pageSize);
            }}
          >
            {data}
          </Button>
        );
      },
    },
    {
      accessorKey: "state",
      header: t("us_state"),
      cell: ({ row }) => {
        const stateValue = row.original.state;
        const lockingValue = row.original.locking;
        if (stateValue === "suspension") {
          return (
            <p className="font-red font-medium">{t("common_suspension")}</p>
          );
        } else if (stateValue === "freeze") {
          return <p className="font-red font-medium">{t("common_freeze")}</p>;
        } else if (lockingValue === "locking") {
          return <p className="font-red font-medium">{t("common_locking")}</p>;
        } else {
          return <p className="font-green font-medium">{t("common_normal")}</p>;
        }
      },
    },
    {
      accessorKey: "balance",
      header: t("us_balance"),
    },
    {
      accessorKey: "total_balance",
      header: t("us_total_balance"),
    },
    {
      accessorKey: "bonus",
      header: t("us_bonus_ratio"),
      cell: ({ row }) => {
        const bonusType = row.original.bonus_type;
        if (bonusType === "single") {
          return (
            <p>
              {t("a_bonus_one") +
                parseFloat(String(row.original.bonus_rate)) +
                "%"}
            </p>
          );
        } else if (bonusType === "both") {
          return (
            <p>
              {t("a_bonus_two") +
                parseFloat(String(row.original.bonus_rate)) +
                "%"}
            </p>
          );
        }
      },
    },
    {
      accessorKey: "share",
      header: t("us_share"),
      cell: ({ row }) => {
        const shareType = row.original.share_type;
        if (shareType) {
          return <p>{row.original.share_rate + "%"}</p>;
        } else {
          return <p>0%</p>;
        }
      },
    },
    {
      accessorKey: "createdAt",
      header: t("us_created_at"),
      cell: ({ row }) => {
        const created = row.original.createdAt;
        const rawString = String(created);
        const parts = formatLocalDateTime(rawString).split(" ");
        if (parts.length < 2) {
          return <span>{rawString}</span>;
        }
        const datePart = parts[0];
        const timePart = parts[1].split(".")[0];

        return (
          <span>
            {datePart}
            <br />
            {timePart}
          </span>
        );
      },
    },
    {
      accessorKey: "updatedAt",
      header: t("us_updated_at"),
      cell: ({ row }) => {
        const updated = row.original.updatedAt;
        const rawString = String(updated);
        const parts = formatLocalDateTime(rawString).split(" ");
        if (parts.length < 2) {
          return <span>{rawString}</span>;
        }
        const datePart = parts[0];
        const timePart = parts[1].split(".")[0];

        return (
          <span>
            {datePart}
            <br />
            {timePart}
          </span>
        );
      },
    },
    {
      id: "actions",
      header: t("common_operation"),
      cell: ({ row }) => {
        const handleActionChange = (newValue: string) => {
          switch (newValue) {
            case "user_topup":
              navigate(
                `/admin/user_search/${row.original.role?.name}/${row.original.id}/topup`
              );
              break;
            case "user_modify_status":
              navigate(
                `/admin/user_search/${row.original.role?.name}/${row.original.id}/modify_status`
              );
              break;
            case "user_change_password":
              navigate(
                `/admin/user_search/${row.original.role?.name}/${row.original.id}/change_password`
              );
              break;
            case "bet_limit_config":
              navigate(
                `/admin/user_search/${row.original.role?.name}/${row.original.id}/bet_limit_config`
              );
              break;
            case "user_change_name":
              navigate(
                `/admin/user_search/${row.original.role?.name}/${row.original.id}/change_name`
              );
              break;
            case "update_info":
              navigate(
                `/admin/user_search/${row.original.role?.name}/${row.original.id}/update_info`
              );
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
              className={
                row.original.role?.name === "member" ? "hidden " : "block mb-1"
              }
              onClick={() => {
                setCreatorAccount(String(row.original.account));
                fetchUser(
                  account,
                  String(row.original.account),
                  currentPage,
                  pageSize
                );
              }}
            >
              {t("us_view_subordinates")}
            </Button>
            <SelectField
              id={`agent-${row.original.id}`}
              value={actionSelectedMap[row.original.id ?? 0] || ""}
              onChange={(newValue) => {
                setActionSelectedMap((prev) => ({
                  ...prev,
                  [row.original.id ?? 0]: newValue,
                }));
                handleActionChange(newValue);
              }}
              options={actions.map((d) => ({
                value: String(d.id),
                label: d.name ?? "",
              }))}
              required={false}
              selectWidth="w-40"
              placeholder={t("common_operation")}
            />
          </div>
        );
      },
    },
  ];

  return (
    <div>
      {!illegal && !prohibited ? (
        <div className="space-y-4">
          <div className="flex gap-4 w-1/2">
            <div className="w-full">
              <InputField
                id="account"
                label={t("us_account")}
                labelWidth={isEn ? "md:w-16" : "md:w-10"}
                required={false}
                type="text"
                value={account}
                onChange={(e) => {
                  setAccount(e.target.value);
                }}
              />
            </div>
            <div className="w-full">
              <InputField
                id="creator_account"
                label={t("us_parent_account")}
                labelWidth={isEn ? "md:w-31" : "md:w-17 "}
                required={false}
                type="text"
                value={creatorAccount}
                onChange={(e) => {
                  setCreatorAccount(e.target.value);
                }}
              />
            </div>
          </div>
          <div>
            <Button
              variant="info"
              type="button"
              onClick={() =>
                fetchUser(account, creatorAccount, currentPage, pageSize)
              }
            >
              <Icons.save />
              {t("common_search")}
            </Button>
          </div>
          <DataTable columns={columns} data={users} title={t("us_title")} />
          <div className="sticky bottom-0 bg-white border-t p-4 flex justify-between items-center">
            <BasePagination
              currentPage={currentPage}
              totalItems={totalItems}
              initialLimit={pageSize}
              onPageChange={handlePageChange}
              onLimitChange={handleLimitChange}
            />
          </div>
          <ConfirmDialog
            open={errorDialogOpen}
            onClose={() => {
              setErrorDialogOpen(false);
              if (noData) {
                setNoData(false);
                setAccount("");
                setCreatorAccount("");
                fetchUser("", "", currentPage, pageSize);
              }
            }}
            status="fail"
            message={errorMessage ?? ""}
          />
        </div>
      ) : (
        <div
          className={`min-h-screen flex flex-col items-center justify-center relative text-white ${
            errorDialogOpen ? "bg-gray-200" : "bg-[#01012e]"
          }`}
        >
          <ConfirmDialog
            open={errorDialogOpen}
            onClose={() => {
              setErrorDialogOpen(false);
              navigate("/admin");
            }}
            status="fail"
            message={errorMessage ?? ""}
          />
        </div>
      )}
    </div>
  );
};

export default UserSearch;
