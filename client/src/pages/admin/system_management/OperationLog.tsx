import { getOperationLog } from "@/api/admin/operation-log";
import CommonSearchPanel from "@/components/shared/CommonSearchPanel";
import DataTable from "@/components/shared/DataTable";
import InputField from "@/components/shared/InputField";
import SelectField from "@/components/shared/SelectField";
import { useLoading } from "@/contexts/LoadingContext";
import { OperationLogs } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import dayjs from "dayjs";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

const OperationLog = () => {
  const [operationLog, setOperationLog] = useState<OperationLogs[]>([]);
  const { setIsLoading } = useLoading();
  const [operatorAccount, setOperatorAccount] = useState("");
  const [operatedAccount, setOperatedAccount] = useState("");
  const [ipLocation, setIpLocation] = useState("");
  const [selectedAction, setSelectedAction] = useState("");
  const { t } = useTranslation();
  const options = [
    { value: "", label: t("op_all") },
    { value: "topup", label: t("op_topup") },
    { value: "modify_status", label: t("op_modify_status") },
    { value: "login", label: t("op_login") },
    { value: "wash_code", label: t("op_modify_wash_code") },
    { value: "recalculation", label: t("op_recalculate") },
    { value: "cancel", label: t("op_cancel") },
  ];

  const handleSearch = async (
    startDate: string,
    endDate: string,
    commonPage?: number | undefined,
    commonPageSize?: number | undefined
  ) => {
    const filters = {
      startDate,
      endDate,
      operatorAccount,
      operatedAccount,
      ipLocation,
      selectedAction,
      page: commonPage,
      pageSize: commonPageSize,
    };
    try {
      setIsLoading(true);
      const result = await getOperationLog(filters);
      setOperationLog(result.data.operationLogs);
    } catch (error) {
      console.error("Error fetching roles", error);
      toast.error("Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };
  const handleExport = () => console.log("Excel Export Function.");

  const columns: ColumnDef<OperationLogs>[] = [
    {
      accessorKey: "id",
      header: "No.",
    },
    {
      accessorKey: "operator.account",
      header: t("op_account"),
    },
    {
      accessorKey: "action_display",
      header: t("op_action"),
    },
    {
      accessorKey: "operatedUser.account",
      header: t("op_target_account"),
    },
    {
      accessorKey: "description",
      header: t("op_description"),
      cell: ({ getValue }) => {
        const rawString = String(getValue());
        const lines = rawString.split(/<br\s*\/?>/i);

        return (
          <span>
            {lines.map((line, index) => (
              <React.Fragment key={index}>
                {line}
                {index < lines.length - 1 && <br />}
              </React.Fragment>
            ))}
          </span>
        );
      },
    },
    {
      accessorKey: "operation_id",
      header: t("op_id"),
    },
    {
      accessorKey: "createdAt",
      header: t("op_time"),
      cell: ({ row }) =>
        dayjs(row.original.createdAt).format("YYYY-MM-DD HH:mm:ss"),
    },
    {
      accessorKey: "ip_location",
      header: t("op_ip_address"),
    },
  ];

  return (
    <div>
      <CommonSearchPanel
        onSearch={handleSearch}
        onExport={handleExport}
        initFlg={true}
      >
        <div className="flex gap-5">
          <InputField
            id="operator_account"
            label={t("op_account")}
            type="text"
            required={false}
            defaultValue={operatorAccount}
            onChange={(e) => {
              setOperatorAccount(e.target.value);
            }}
          />
          <InputField
            id="operated_account"
            label={t("op_target_account")}
            required={false}
            defaultValue={operatedAccount}
            onChange={(e) => {
              setOperatedAccount(e.target.value);
            }}
          />
        </div>
        <div className="flex gap-5">
          <InputField
            id="ip_address"
            label={t("op_ip_address")}
            required={false}
            defaultValue={ipLocation}
            onChange={(e) => {
              setIpLocation(e.target.value);
            }}
          />
          <SelectField
            id="actions"
            label={t("op_action")}
            required={false}
            options={options}
            value={selectedAction}
            onChange={(newValue) => setSelectedAction(newValue)}
          />
        </div>
      </CommonSearchPanel>
      <div className="space-y-4">
        <DataTable
          columns={columns}
          data={operationLog}
          title={t("op_title")}
        />
      </div>
    </div>
  );
};

export default OperationLog;
