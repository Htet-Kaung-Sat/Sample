import { getOperationLog } from "@/api/admin/operation-log";
import { getUser } from "@/api/admin/user";
import BasePagination from "@/components/shared/BasePagination";
import CommonSearchPanel from "@/components/shared/CommonSearchPanel";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import DataTable from "@/components/shared/DataTable";
import InputField from "@/components/shared/InputField";
import SelectField from "@/components/shared/SelectField";
import { useLoading } from "@/contexts/LoadingContext";
import { OperationLogs } from "@/types/OperationLog";
import { User } from "@/types/User";
import { ColumnDef } from "@tanstack/react-table";
import { AxiosError } from "axios";
import dayjs from "dayjs";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

const OperationLog = () => {
  const stored = localStorage.getItem("loginUser");
  const loginUser: User | null = stored ? JSON.parse(stored) : null;
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [operationLog, setOperationLog] = useState<OperationLogs[]>([]);
  const [operatorAccount, setOperatorAccount] = useState("");
  const [operatedAccount, setOperatedAccount] = useState("");
  const [ipLocation, setIpLocation] = useState("");
  const [selectedAction, setSelectedAction] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [prohibited, setProhibited] = useState(false);
  const [illegal, setIllegal] = useState(false);
  const [searchKey, setSearchKey] = useState(0);
  const handleReload = () => {
    setSearchKey((prev) => prev + 1);
  };
  const { setIsLoading } = useLoading();
  const navigate = useNavigate();
  const didFetch = useRef(false);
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

  useEffect(() => {
    if (!didFetch.current) {
      const fetchInit = async () => {
        try {
          await getUser(Number(loginUser?.id));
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
      fetchInit();
      didFetch.current = true;
    }
  }, []);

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
    setCurrentPage(commonPage ? commonPage : 1);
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
      let dayDiff = 0;
      if (startDate) {
        const getAdjustedDate = (dateInput: string | Date) => {
          const d = new Date(dateInput);
          if (d.getHours() < 7) {
            d.setDate(d.getDate() - 1);
          }
          d.setHours(7, 0, 0, 0);
          return d;
        };
        const adjustedStart = getAdjustedDate(startDate);
        const adjustedNow = getAdjustedDate(new Date());

        const diffInMs = adjustedNow.getTime() - adjustedStart.getTime();
        dayDiff = Math.round(diffInMs / (1000 * 60 * 60 * 24));
      }
      setIsLoading(false);
      if (
        loginUser?.day_limit &&
        (dayDiff > loginUser?.day_limit ||
          (loginUser?.day_limit > 0 && startDate === ""))
      ) {
        setErrorMessage(
          t("common_day_error_part1") +
            loginUser?.day_limit +
            t("common_day_error_part2")
        );
        setErrorDialogOpen(true);
      } else {
        setOperationLog(result.data.operationLogs);
        setTotalItems(result.data.pagination.total);
      }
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
            setErrorMessage(t("no_data"));
          } else {
            setErrorMessage(error.response?.data?.message || t("no_data"));
          }
        } else {
          setErrorMessage(String(error));
        }
        setErrorDialogOpen(true);
        setIsLoading(false);
      }
    }
  };
  const handleExport = () => console.log("Excel Export Function.");

  const columns: ColumnDef<OperationLogs>[] = [
    {
      accessorKey: "id",
      header: "No",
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
      {!illegal && !prohibited ? (
        <div>
          <CommonSearchPanel
            key={searchKey}
            onSearch={handleSearch}
            onExport={handleExport}
            initFlg={true}
            commonPage={currentPage}
            commonPageSize={pageSize}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-2">
              <InputField
                id="operator_account"
                label={t("op_account")}
                labelWidth=""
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
                labelWidth=""
                required={false}
                defaultValue={operatedAccount}
                onChange={(e) => {
                  setOperatedAccount(e.target.value);
                }}
              />
              <InputField
                id="ip_address"
                label={t("op_ip_address")}
                labelWidth=""
                required={false}
                defaultValue={ipLocation}
                onChange={(e) => {
                  setIpLocation(e.target.value);
                }}
              />
              <SelectField
                id="actions"
                label={t("op_action")}
                labelWidth=""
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
              setOperatorAccount("");
              setOperatedAccount("");
              setIpLocation("");
              setSelectedAction("");
              handleReload();
            }}
            status="fail"
            message={errorMessage ?? ""}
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

export default OperationLog;
