import { getOperationLog } from "@/api/admin/operationLog";
import CommonSearchPanel from "@/components/shared/CommonSearchPanel";
import DataTable from "@/components/shared/DataTable";
import InputField from "@/components/shared/InputField";
import SelectField from "@/components/shared/SelectField";
import { useLoading } from "@/contexts/LoadingContext";
import { OperationLogs } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import dayjs from "dayjs";
import { useState } from "react";
import { toast } from "sonner";

const OperationLog = () => {
  const [operationLog, setOperationLog] = useState<OperationLogs[]>([]);
  const { setIsLoading } = useLoading();
  const [operatorAccount, setOperatorAccount] = useState("");
  const [operatedAccount, setOperatedAccount] = useState("");
  const [ipLocation, setIpLocation] = useState("");
  const [selectedAction, setSelectedAction] = useState("");
  const options = [
    { value: "", label: "全部" },
    { value: "topup", label: "充值" },
    { value: "modify_status", label: "修改状态" },
    { value: "login", label: "登录" },
    { value: "wash_code", label: "修改洗码设置" },
    { value: "recalculation", label: "重算" },
    { value: "cancel", label: "撤销" },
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
      header: "操作人帐号",
    },
    {
      accessorKey: "action_display",
      header: "操作动作",
    },
    {
      accessorKey: "operatedUser.account",
      header: "被操作人帐号",
    },
    {
      accessorKey: "description",
      header: "操作描述",
    },
    {
      accessorKey: "operation_id",
      header: "操作id",
    },
    {
      accessorKey: "createdAt",
      header: "操作时间",
      cell: ({ row }) =>
        dayjs(row.original.createdAt).format("YYYY-MM-DD HH:mm:ss"),
    },
    {
      accessorKey: "ip_location",
      header: "IP位置",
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
            label="操作人帐号"
            type="text"
            required={false}
            defaultValue={operatorAccount}
            onChange={(e) => {
              setOperatorAccount(e.target.value);
            }}
          />
          <InputField
            id="operated_account"
            label="被操作人帐号"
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
            label="IP位置"
            required={false}
            defaultValue={ipLocation}
            onChange={(e) => {
              setIpLocation(e.target.value);
            }}
          />
          <SelectField
            id="actions"
            label="操作动作"
            required={false}
            options={options}
            value={selectedAction}
            onChange={(newValue) => setSelectedAction(newValue)}
          />
        </div>
      </CommonSearchPanel>
      <div className="space-y-4">
        <DataTable columns={columns} data={operationLog} title="操作日志" />
      </div>
    </div>
  );
};

export default OperationLog;
