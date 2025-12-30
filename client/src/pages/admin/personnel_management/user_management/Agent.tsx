import { getUsers } from "@/api/admin/user";
import AgentTree from "@/components/shared/AgentTree ";
import BasePagination from "@/components/shared/BasePagination";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import DataTable from "@/components/shared/DataTable";
import SelectField from "@/components/shared/SelectField";
import { Button } from "@/components/ui/button";
import { useLoading } from "@/contexts/LoadingContext";
import { User } from "@/types/User";
import { ColumnDef } from "@tanstack/react-table";
import { AxiosError } from "axios";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

const Agent = () => {
  const stored = localStorage.getItem("loginUser");
  const loginUser: User | null = stored ? JSON.parse(stored) : null;
  const [upperUserAccount, setUpperUserAccount] = useState(loginUser?.account);
  const [agentUsers, setAgentUsers] = useState<User[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [actionSelectedMap, setActionSelectedMap] = useState<
    Record<number, string>
  >({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [prohibited, setProhibited] = useState(false);
  const [illegal, setIllegal] = useState(false);
  const { actions, setIsLoading } = useLoading();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handlePageChange = async (page: number) => {
    if (currentPage !== page) {
      setCurrentPage(page);
      await handleAgentSearch(String(upperUserAccount), page, pageSize);
    }
  };

  const handleLimitChange = async (limit: number) => {
    if (limit !== pageSize) {
      setPageSize(limit);
      setCurrentPage(1);
      await handleAgentSearch(String(upperUserAccount), 1, limit);
    }
  };

  const handleAgentSearch = async (
    account: string,
    commonPage?: number | undefined,
    commonPageSize?: number | undefined
  ) => {
    try {
      setIsLoading(true);
      const res = await getUsers({
        page: commonPage,
        limit: commonPageSize,
        creator_account: account ? account : loginUser?.account,
        role_name: "agent",
        totalBalance: true,
        order: "id:DESC",
      });
      setAgentUsers(res.data.users);
      setUpperUserAccount(account);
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
          setErrorMessage(error.response?.data?.message ?? String(error));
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
      header: "ID",
    },
    {
      accessorKey: "account",
      header: t("a_account"),
    },
    {
      accessorKey: "name",
      header: t("a_name"),
    },
    {
      accessorKey: "share",
      header: t("a_share"),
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
      accessorKey: "balance",
      header: t("a_balance"),
    },
    {
      accessorKey: "total_balance",
      header: t("a_total_balance"),
    },
    {
      accessorKey: "bonus",
      header: t("a_bonus_ratio"),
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
      accessorKey: "state",
      header: t("a_state"),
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
      id: "actions",
      header: t("common_operation"),
      cell: ({ row }) => {
        const handleActionChange = (newValue: string) => {
          switch (newValue) {
            case "user_topup":
              localStorage.setItem(
                "upperUserAccount",
                String(upperUserAccount)
              );
              navigate(`/admin/user_management/agent/${row.original.id}/topup`);
              break;
            case "user_modify_status":
              localStorage.setItem(
                "upperUserAccount",
                String(upperUserAccount)
              );
              navigate(
                `/admin/user_management/agent/${row.original.id}/modify_status`
              );
              break;
            case "user_change_password":
              localStorage.setItem(
                "upperUserAccount",
                String(upperUserAccount)
              );
              navigate(
                `/admin/user_management/agent/${row.original.id}/change_password`
              );
              break;
            case "bet_limit_config":
              localStorage.setItem(
                "upperUserAccount",
                String(upperUserAccount)
              );
              navigate(
                `/admin/user_management/agent/${row.original.id}/bet_limit_config`
              );
              break;
            case "user_change_name":
              localStorage.setItem(
                "upperUserAccount",
                String(upperUserAccount)
              );
              navigate(
                `/admin/user_management/agent/${row.original.id}/change_name`
              );
              break;
            case "update_info":
              localStorage.setItem(
                "upperUserAccount",
                String(upperUserAccount)
              );
              navigate(
                `/admin/user_management/member/${row.original.id}/update_info`
              );
              break;
            default:
              break;
          }
        };
        return (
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
        );
      },
    },
  ];

  return (
    <div>
      {!illegal && !prohibited ? (
        <div className="relative min-h-[400px]">
          <Button variant="info"> {t("common_export")} </Button>
          <div className="overflow-x-auto max-h-[500px] mt-1">
            <DataTable columns={columns} data={agentUsers} />
          </div>
          <div className="sticky bottom-0 bg-white border-t p-4 flex justify-between items-center">
            <BasePagination
              currentPage={currentPage}
              totalItems={totalItems}
              initialLimit={pageSize}
              onPageChange={handlePageChange}
              onLimitChange={handleLimitChange}
            />
          </div>
          <AgentTree
            onSearch={handleAgentSearch}
            commonPage={currentPage}
            commonPageSize={pageSize}
          />
        </div>
      ) : (
        <div
          className={`min-h-screen flex flex-col items-center justify-center relative text-white ${
            errorDialogOpen ? "bg-gray-200" : "bg-[#483e39]"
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

export default Agent;
