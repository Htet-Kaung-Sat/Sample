import ActionDropdown from "@/components/shared/ActionDropdown";
import BasePagination from "@/components/shared/BasePagination";
import DataTable from "@/components/shared/DataTable";
import DeleteDialog from "@/components/shared/DeleteDialog";
import InputField from "@/components/shared/InputField";
import SelectField from "@/components/shared/SelectField";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Icons } from "@/components/ui/icons";
import { OnlinePlayers } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

type FormValues = {
  id: number;
};

const OnlinePlayer = () => {
  const { watch } = useForm<FormValues>();
  const { t } = useTranslation();
  const [openDialog, setOpenDialog] = useState(false);
  const columns: ColumnDef<OnlinePlayers>[] = [
    {
      accessorKey: "bet_slip",
      header: t("op_search_bet"),
    },
    {
      accessorKey: "id",
      header: t("op_no"),
    },
    {
      accessorKey: "account_no",
      header: t("op_account_name"),
    },
    {
      accessorKey: "name",
      header: t("op_full_name"),
    },
    {
      accessorKey: "upper_agent",
      header: t("op_parent_agent"),
    },
    {
      accessorKey: "general_agent",
      header: t("op_master_agent"),
    },
    {
      accessorKey: "memeber_balance",
      header: t("op_member_balance"),
    },
    {
      id: "actions",
      header: t("op_operation"),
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

  const onlinePlayersData = useMemo<OnlinePlayers[]>(
    () => [
      {
        bet_slip: "BS-1001",
        id: 1,
        account_no: "player001",
        name: "Aung Aung",
        upper_agent: "Agent001",
        general_agent: "GA001",
        memeber_balance: 1500.5,
      },
      {
        bet_slip: "BS-1002",
        id: 2,
        account_no: "player002",
        name: "Mg Mg",
        upper_agent: "Agent003",
        general_agent: "GA002",
        memeber_balance: 820.75,
      },
      {
        bet_slip: "BS-1003",
        id: 3,
        account_no: "player003",
        name: "Kyaw Kyaw",
        upper_agent: "Agent002",
        general_agent: "GA001",
        memeber_balance: 2130.0,
      },
      {
        bet_slip: "BS-1004",
        id: 4,
        account_no: "player004",
        name: "Zin Moe",
        upper_agent: "Agent005",
        general_agent: "GA003",
        memeber_balance: 540.25,
      },
      {
        bet_slip: "BS-1005",
        id: 5,
        account_no: "player005",
        name: "Su Su",
        upper_agent: "Agent004",
        general_agent: "GA002",
        memeber_balance: 9999.99,
      },
    ],
    []
  );

  const [currentPage, setCurrentPage] = useState(1);

  const pageSize = 2;
  const totalItems = onlinePlayersData.length;
  const start = (currentPage - 1) * pageSize;
  const end = start + pageSize;
  const paginatedData = onlinePlayersData.slice(start, end);

  const handleConfirmDelete = async () => {
    toast.success("Successfully deleted.");
    setOpenDialog(false);
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Online PLayers</h2>
      <Card className="max-w-xl w-full p-4">
        <CardContent>
          <fieldset>
            <form className="space-y-3">
              <div className="flex gap-4 items-center">
                <div className="w-full">
                  <SelectField
                    id="identity_id"
                    label={t("op_second")}
                    required={false}
                    value={watch("id")}
                    options={[
                      { value: 1, label: String("1 " + t("op_second")) },
                      { value: 3, label: String("3 " + t("op_second")) },
                      { value: 5, label: String("5 " + t("op_second")) },
                      { value: 10, label: String("10 " + t("op_second")) },
                      { value: 15, label: String("15 " + t("op_second")) },
                    ]}
                  />
                </div>
                <div className="w-full">
                  <InputField
                    id="parent\_name"
                    label={t("op_name")}
                    required={false}
                    type="text"
                  />
                </div>
              </div>
              <div>
                <Button variant="info" type="submit">
                  <Icons.save />
                  {t("common_search")}
                </Button>
              </div>
            </form>
          </fieldset>
        </CardContent>
      </Card>
      <DataTable columns={columns} data={paginatedData} title="在线玩家" />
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

export default OnlinePlayer;
