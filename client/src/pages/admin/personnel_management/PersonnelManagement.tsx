import { getRoles } from "@/api/admin/role";
import { getUsers } from "@/api/admin/user";
import BasePagination from "@/components/shared/BasePagination";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import DataTable from "@/components/shared/DataTable";
import InputField from "@/components/shared/InputField";
import SelectField from "@/components/shared/SelectField";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useLoading } from "@/contexts/LoadingContext";
import { Role } from "@/types/Role";
import { User } from "@/types/User";
import { ColumnDef } from "@tanstack/react-table";
import { AxiosError } from "axios";
import dayjs from "dayjs";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

const PersonnelManagement = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [nameAccount, setNameAccount] = useState<string>("account");
  const [name, setName] = useState<string>("");
  const [state, setState] = useState<string>("");
  const [role, setRole] = useState<string>("");
  const [roles, setRoles] = useState<Role[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [prohibited, setProhibited] = useState(false);
  const [illegal, setIllegal] = useState(false);
  const { setIsLoading } = useLoading();
  const navigate = useNavigate();
  const didFetch = useRef(false);
  const { t } = useTranslation();
  const nameAccounts = [
    { id: "account", name: t("pm_account") },
    { id: "name", name: t("pm_name") },
  ];
  const stateData = [
    { id: "normal", name: t("common_normal") },
    { id: "suspension", name: t("common_suspension") },
  ];
  useEffect(() => {
    if (!didFetch.current) {
      fetchInit();
      didFetch.current = true;
    }
  }, []);
  const fetchInit = async () => {
    try {
      const result = await getRoles({
        roleNames: "agent, member",
        order: "id:ASC",
      });
      setRoles(result.data.roles || []);
      handleSearch(currentPage, pageSize);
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

  const handlePageChange = async (page: number) => {
    if (currentPage !== page) {
      setCurrentPage(page);
      await handleSearch(page, pageSize, name, state, role);
    }
  };

  const handleLimitChange = async (limit: number) => {
    if (limit !== pageSize) {
      setPageSize(limit);
      setCurrentPage(1);
      await handleSearch(1, limit, name, state, role);
    }
  };

  const handleSearch = async (
    page: number,
    limit: number,
    currentName?: string,
    currentState?: string,
    currentRole?: string
  ) => {
    setIsLoading(true);
    try {
      const res = await getUsers({
        page: page,
        limit: limit,
        nameAccount: nameAccount,
        name: currentName !== undefined ? currentName : name,
        state: currentState !== undefined ? currentState : state,
        role: currentRole !== undefined ? currentRole : role,
        include: "role",
        allHierarchy: true,
        order: "id:DESC",
      });
      setUsers(res.data.users);
      setTotalItems(res.data.pagination.total);
      setIsLoading(false);
    } catch (error) {
      if (error instanceof AxiosError) {
        if (error.response?.data?.message === "查无资料") {
          setErrorMessage(t("no_data"));
        } else {
          setErrorMessage(error.response?.data?.message || t("no_data"));
        }
      } else {
        setErrorMessage("An unexpected error occurred");
      }
      setIsLoading(false);
      setErrorDialogOpen(true);
    }
  };

  const columns: ColumnDef<User>[] = [
    { accessorKey: "id", header: t("pm_id") },
    {
      accessorKey: "level",
      header: t("pm_level_role"),
      cell: ({ row }) => {
        return (
          <span>
            [{row.original.level}]
            {row.original.role?.chinese_name === "会员"
              ? t("member")
              : row.original.role?.chinese_name === "代理"
              ? t("agent")
              : ""}
          </span>
        );
      },
    },
    { accessorKey: "account", header: t("pm_account") },
    { accessorKey: "name", header: t("pm_name") },
    {
      accessorKey: "state",
      header: t("pm_state"),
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
      header: t("pm_amount"),
    },
    {
      accessorKey: "createdAt",
      header: t("pm_created_at"),
      cell: ({ row }) =>
        dayjs(row.original.createdAt).format("YYYY-MM-DD HH:mm:ss"),
    },
    {
      accessorKey: "updatedAt",
      header: t("pm_updated_at"),
      cell: ({ row }) =>
        dayjs(row.original.updatedAt).format("YYYY-MM-DD HH:mm:ss"),
    },
  ];

  return (
    <div>
      {!illegal && !prohibited ? (
        <div>
          <div className="mb-4 flex items-center gap-2">
            <SelectField
              id="name_account"
              required={false}
              value={nameAccount}
              onChange={(newValue) => setNameAccount(newValue)}
              options={nameAccounts.map((d) => ({
                value: String(d.id),
                label: d.name,
              }))}
              selectWidth="w-full"
            />
            <InputField
              id="account"
              label=""
              labelWidth=""
              inputWidth="w-50"
              value={name}
              required={false}
              onChange={(e) => {
                setName(e.target.value);
              }}
              placeholder={t(
                nameAccounts.find((acc) => acc.id === nameAccount)?.name || ""
              )}
            />
          </div>
          <div>
            <div className="flex flex-row items-center gap-2 mb-4">
              <div className="mr-6">
                <SelectField
                  id="state"
                  label={t("pm_state")}
                  required={false}
                  value={state}
                  labelWidth=""
                  selectWidth="w-50"
                  onChange={(newValue) => setState(newValue)}
                  options={stateData.map((d) => ({
                    value: String(d.id),
                    label: d.name,
                  }))}
                  placeholder={t("common_please_select")}
                />
              </div>
              <div>
                <SelectField
                  id="role"
                  label={t("pm_role")}
                  required={false}
                  value={role}
                  labelWidth=""
                  selectWidth="w-50"
                  onChange={(newValue) => setRole(newValue)}
                  options={roles.map((d) => ({
                    value: d.id,
                    label:
                      d.chinese_name === "代理"
                        ? t("pm_agent")
                        : d.chinese_name === "会员"
                        ? t("pm_member")
                        : d.chinese_name,
                  }))}
                  placeholder={t("common_please_select")}
                />
              </div>
            </div>
          </div>
          <div className="flex flex-row items-center gap-2 mb-4">
            <div className="flex  gap-3">
              <Checkbox id="dir_sub_flg" />
              <Label htmlFor="dir_sub_flg">
                {t("include_direct_subordinates")}
              </Label>
            </div>
            <div className="flex justify-start mt-1 gap-2">
              <Button
                className="bg-blue-400 md:px-4 sm:py-2"
                onClick={() => {
                  handleSearch(currentPage, pageSize, name, state, role);
                }}
              >
                {t("common_search")}
              </Button>
            </div>
          </div>
          <div className="space-y-4">
            <DataTable columns={columns} data={users} title={t("pm_title")} />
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
              setNameAccount("account");
              setName("");
              setState("");
              setRole("");
              handleSearch(currentPage, pageSize, "", "", "");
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

export default PersonnelManagement;
