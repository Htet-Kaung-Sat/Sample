import { getUsers, updateUser } from "@/api/admin/user";
import { getOnlinePlayers } from "@/api/admin/bet-result";
import DataTable from "@/components/shared/DataTable";
import InputField from "@/components/shared/InputField";
import SelectField from "@/components/shared/SelectField";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";
import { OnlinePlayers } from "@/types";
import { User } from "@/types/User";
import { ColumnDef } from "@tanstack/react-table";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import dayjs from "dayjs";
import ConfirmDialog from "@/components/shared/ConfirmDialog";

const OnlinePlayer = () => {
  const { t } = useTranslation();
  const [users, setUsers] = useState<User[]>([]);
  const [searchAccount, setSearchAccount] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [expandedUserId, setExpandedUserId] = useState<number | null>(null);
  const [updateUserId, setUpdateUserId] = useState<number | null>(null);
  const [onlinePlayers, setOnlinePlayers] = useState<OnlinePlayers[]>([]);
  const [pollingSeconds, setPollingSeconds] = useState<number>(3);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);

  const fetchUserOnlinePlayers = async () => {
    setErrorMessage(null);
    try {
      const filters = {
        state: "online",
        hierarchyMembers: true,
        account: searchAccount,
      };
      const results = await getUsers(filters);
      setUsers(results.data.users);
    } catch (error) {
      setErrorMessage(String(error));
      toast.error(errorMessage);
    }
  };

  const fetchOnlinePlayers = async (userId: number) => {
    setErrorMessage(null);
    try {
      const filters = {
        user_id: userId,
      };
      const results = await getOnlinePlayers(filters);
      setOnlinePlayers(results.data.onlinePlayers);
    } catch (error) {
      setErrorMessage(String(error));
      toast.error(errorMessage);
    }
  };

  const handleConfirmOffline = async (userId: number | null) => {
    if (!userId) return;
    try {
      const result = await updateUser(Number(userId), { state: "offline" });
      toast.success(result.message);
      fetchUserOnlinePlayers();
    } catch (error) {
      setErrorMessage(String(error));
      toast.error(errorMessage);
    }
  };

  useEffect(() => {
    fetchUserOnlinePlayers();
    if (!expandedUserId) return;
    fetchOnlinePlayers(expandedUserId);
    const interval = setInterval(() => {
      fetchUserOnlinePlayers();
      fetchOnlinePlayers(expandedUserId);
    }, pollingSeconds * 1000);
    return () => clearInterval(interval);
  }, [expandedUserId, pollingSeconds]);

  const columns: ColumnDef<User>[] = [
    {
      accessorKey: "bet_slip",
      header: t("op_search_bet"),
      cell: ({ row }) => (
        <Button
          size="sm"
          variant="default"
          onClick={() => {
            const userId = row?.original.id;
            if (!userId) {
              return null;
            }
            if (expandedUserId === userId) {
              setExpandedUserId(null);
              setOnlinePlayers([]);
            } else {
              setExpandedUserId(userId);
            }
          }}
        >
          {expandedUserId === row.original.id
            ? t("common_destructive")
            : t("common_search")}
        </Button>
      ),
    },
    {
      accessorKey: "id",
      header: t("op_no"),
    },
    {
      accessorKey: "account",
      header: t("op_account_name"),
    },
    {
      accessorKey: "name",
      header: t("op_full_name"),
    },
    {
      accessorKey: "creator_account",
      header: t("op_parent_agent"),
    },
    {
      accessorKey: "general_agent",
      header: t("op_master_agent"),
    },
    {
      accessorKey: "balance",
      header: t("op_member_balance"),
    },
    {
      id: "actions",
      header: t("op_operation"),
      cell: ({ row }) => {
        const userId = row.original.id;
        if (!userId) {
          return;
        }
        return (
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              setConfirmDialogOpen(true);
              setUpdateUserId(userId);
            }}
          >
            {t("common_offline")}
          </Button>
        );
      },
    },
  ];
  const onlinePlayerColumns: ColumnDef<OnlinePlayers>[] = [
    {
      accessorKey: "desk_session_round",
      header: t("op_order_number"),
    },
    {
      accessorKey: "betting_time",
      header: t("op_bet_time"),
      cell: ({ row }) => (
        <span>
          {dayjs(row.original.betting_time).format("YYYY-MM-DD HH:mm:ss")}
        </span>
      ),
    },
    {
      accessorKey: "betting_area",
      header: t("op_betting_area"),
    },
    {
      accessorKey: "bets",
      header: t("op_betting_amount"),
    },
    {
      accessorKey: "ip",
      header: t("op_ip"),
    },
  ];
  return (
    <div className="space-y-4">
      <div className="flex flex-row gap-5 items-start">
        <div className="w-half">
          <SelectField
            id="identity_id"
            label={t("op_second")}
            labelWidth=""
            value={pollingSeconds}
            onChange={(val) => setPollingSeconds(Number(val))}
            options={[
              { value: 1, label: "1 Second" },
              { value: 3, label: "3 Seconds" },
              { value: 5, label: "5 Seconds" },
              { value: 10, label: "10 Seconds" },
            ]}
          />
        </div>
        <div className="w-half">
          <InputField
            id="account"
            label={t("op_account_name")}
            labelWidth=""
            type="text"
            required={false}
            horizontal={true}
            onChange={(e) => setSearchAccount(e.target.value)}
            placeholder={t("op_account_name")}
          />
        </div>
      </div>
      <div>
        <Button variant="info" type="submit" onClick={fetchUserOnlinePlayers}>
          <Icons.save />
          {t("common_search")}
        </Button>
      </div>
      <DataTable
        columns={columns}
        data={users}
        title="在线玩家"
        expandedRowId={expandedUserId}
        getRowId={(user) => user.id ?? ""}
        renderExpandedRow={() => (
          <DataTable columns={onlinePlayerColumns} data={onlinePlayers} />
        )}
      />
      <ConfirmDialog
        open={confirmDialogOpen}
        onClose={() => {
          setConfirmDialogOpen(false);
        }}
        onConfirm={() => {
          handleConfirmOffline(updateUserId);
          setConfirmDialogOpen(false);
        }}
        status="confirm"
      />
    </div>
  );
};

export default OnlinePlayer;
