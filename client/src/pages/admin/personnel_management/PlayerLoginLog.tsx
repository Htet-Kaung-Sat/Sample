import { getLoginInfos } from "@/api/admin/logininfo";
import BasePagination from "@/components/shared/BasePagination";
import CommonSearchPanel from "@/components/shared/CommonSearchPanel";
import DataTable from "@/components/shared/DataTable";
import { useLoading } from "@/contexts/LoadingContext";
import { LoginInfo } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";
import { formatLocalDateTime } from "@/utils/DateFormat";
import InputField from "@/components/shared/InputField";

const PlayerLoginLog = () => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [targetAccount, setTargetAccount] = useState("");
  const [ipAddress, setIpAddress] = useState("");
  const [playerLoginLogs, setPlayerLoginLogs] = useState<LoginInfo[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const { setIsLoading } = useLoading();

  const handlePageChange = async (page: number) => {
    if (currentPage !== page) {
      setCurrentPage(page);
      const finalStartStr = startDate;
      const finalEndStr = endDate;
      await handleSearch(finalStartStr, finalEndStr, page, pageSize);
    }
  };

  const handleLimitChange = async (limit: number) => {
    if (limit !== pageSize) {
      setPageSize(limit);
      setCurrentPage(1);
      const finalStartStr = startDate;
      const finalEndStr = endDate;
      await handleSearch(finalStartStr, finalEndStr, 1, limit);
    }
  };

  const handleSearch = async (
    startDate: string,
    endDate: string,
    commonPage?: number | undefined,
    commonPageSize?: number | undefined
  ) => {
    setStartDate(startDate);
    setEndDate(endDate);
    setPlayerLoginLogs([]);
    const filters = {
      startDate,
      endDate,
      targetAccount,
      ipAddress,
      page: commonPage,
      limit: commonPageSize,
      include: "user",
      order: "id:DESC",
    };
    try {
      setIsLoading(true);
      const result = await getLoginInfos(filters);
      setPlayerLoginLogs(result.data.loginInfos);
      setCurrentPage(result.data.pagination.page);
      setTotalItems(result.data.pagination.total);
    } catch (error) {
      console.error("Fetch Error:", error);
    } finally {
      setIsLoading(false);
    }
  };
  const columns: ColumnDef<LoginInfo>[] = [
    {
      accessorKey: "serial_number",
      header: "编号",
    },
    {
      accessorKey: "user.account",
      header: "帐号",
    },
    {
      accessorKey: "state",
      header: "状态",
    },
    {
      accessorKey: "createdAt",
      header: "时间",
      cell: ({ getValue }) => {
        return <span>{formatLocalDateTime(String(getValue()))}</span>;
      },
    },
    {
      accessorKey: "equipment",
      header: "使用设备",
    },
    {
      accessorKey: "browser",
      header: "浏览器",
    },
    {
      accessorKey: "ip_address",
      header: "IP位置",
    },
  ];
  return (
    <div>
      <CommonSearchPanel
        onSearch={handleSearch}
        initFlg={true}
        showButton={false}
        commonPage={currentPage}
        commonPageSize={pageSize}
      >
        <div className="flex">
          <div>
            <InputField
              id="targetAccountInput"
              label="帐号"
              defaultValue={targetAccount}
              required={false}
              labelWidth=""
              inputWidth="w-50"
              onChange={(e) => {
                setTargetAccount(e.target.value);
              }}
            />
          </div>
          <div className="ml-8">
            <InputField
              id="ipAddressInput"
              label="IP位置"
              defaultValue={ipAddress}
              required={false}
              labelWidth=""
              inputWidth="w-50"
              onChange={(e) => {
                setIpAddress(e.target.value);
              }}
            />
          </div>
        </div>
      </CommonSearchPanel>
      <div className="mt-2">
        <DataTable columns={columns} data={playerLoginLogs} />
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
    </div>
  );
};
export default PlayerLoginLog;
