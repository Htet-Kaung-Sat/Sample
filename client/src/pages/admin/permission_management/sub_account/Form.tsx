import { getRoles } from "@/api/admin/role";
import { createUser, getUser, updateUser } from "@/api/admin/user";
import CheckboxField from "@/components/shared/CheckboxField";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import InputField from "@/components/shared/InputField";
import SelectField from "@/components/shared/SelectField";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";
import { Label } from "@/components/ui/label";
import { useLoading } from "@/contexts/LoadingContext";
import { User } from "@/types/User";
import { SubAccountSchema } from "@/validation";
import { yupResolver } from "@hookform/resolvers/yup";
import { AxiosError } from "axios";
import { useEffect, useMemo, useRef, useState } from "react";
import { Controller, Resolver, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import { InferType } from "yup";

type FormValues = InferType<typeof SubAccountSchema>;

const Form = () => {
  const stored = localStorage.getItem("loginUser");
  const loginUser: User | null = stored ? JSON.parse(stored) : null;
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [roleId, setRoleId] = useState<number | null>(null);
  const [formDataCache, setFormDataCache] = useState<FormValues | null>(null);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const navigate = useNavigate();
  const { id } = useParams();
  const { isLoading, setIsLoading } = useLoading();
  const didFetch = useRef(false);
  const { t, i18n } = useTranslation();
  const isEn = i18n.language === "en";
  const dynamicLabelWidth = isEn ? "md:w-36" : "md:w-28";

  useEffect(() => {
    if (!didFetch.current) {
      if (id) {
        fetchSubAccount();
      } else {
        fetchRoles();
      }
      didFetch.current = true;
    }
  }, []);

  const fetchRoles = async () => {
    try {
      const result = await getRoles({ roleNames: "sub_account" });
      const role = result.data.roles?.find(
        (r: { name: string }) => r.name === "sub_account"
      );
      setRoleId(role?.id ?? null);
    } catch (error) {
      console.error("Failed to fetch roles", error);
    }
  };

  const fetchSubAccount = async () => {
    try {
      const data = await getUser(Number(id));
      reset({
        is_update: true,
        state: data.state,
        name: data.name,
        account: data.account,
        login_password: "",
        password: "",
        confirm_password: "",
        day_limit: data.day_limit,
        creator_account: data.creator_account,
      });
      setSelectedPermissions(data.permission?.split("|") || []);
      setRoleId(data.role_id ?? null);
    } catch (error) {
      console.error("Failed to fetch sub-account", error);
    }
  };

  const {
    register,
    control,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: yupResolver(SubAccountSchema) as unknown as Resolver<FormValues>,
    mode: "onChange",
    defaultValues: {
      is_update: !!id,
      state: "online",
      account: "",
      name: "",
      login_password: "",
      password: "",
      confirm_password: "",
      day_limit: 0,
      creator_account: loginUser?.login_account || undefined,
    },
  });

  const permissionTitles = [
    { key: "permission_management", value: "permission_management" },
    { key: "personnel_management", value: "personnel_management1" },
    { key: "report_management", value: "report_management" },
    { key: "system_management", value: "system_management" },
  ];

  const permissions = [
    {
      parent: "permission_management",
      key: "change_password",
      value: "change_password",
    },
    {
      parent: "personnel_management",
      key: "user_management",
      value: "user_management",
    },
    {
      parent: "personnel_management",
      key: "user_search",
      value: "user_search",
    },
    {
      parent: "personnel_management",
      key: "player_login_log",
      value: "player_login_log",
    },
    {
      parent: "personnel_management",
      key: "account_information",
      value: "account_information",
    },
    {
      parent: "personnel_management",
      key: "online_player",
      value: "online_player",
    },
    {
      parent: "personnel_management",
      key: "personnel_management",
      value: "personnel_management",
    },
    { parent: "report_management", key: "code_lookup", value: "code_lookup" },
    {
      parent: "report_management",
      key: "summary_report",
      value: "summary_report",
    },
    {
      parent: "report_management",
      key: "tabletop_report",
      value: "tabletop_report",
    },
    { parent: "report_management", key: "boot_report", value: "boot_report" },
    { parent: "report_management", key: "daily_report", value: "daily_report" },
    {
      parent: "system_management",
      key: "operation_log",
      value: "operation_log",
    },
  ];

  const permissionKeys = permissions.map((p) => p.key);

  const togglePermission = (key: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]
    );
  };

  const handleSelectAll = () => {
    if (selectedPermissions.length === permissionKeys.length) {
      setSelectedPermissions([]);
    } else {
      setSelectedPermissions(permissionKeys);
    }
  };

  const groupedPermissions = useMemo(() => {
    return permissionTitles.map((group) => ({
      ...group,
      items: permissions.filter((p) => p.parent === group.key),
    }));
  }, []);

  const onSubmitValidate = (data: FormValues) => {
    setConfirmDialogOpen(true);
    setFormDataCache(data);
  };

  const onSubmit = async () => {
    setConfirmDialogOpen(false);
    if (!roleId || !loginUser?.login_account) return;

    setIsLoading(true);
    const payload: User = {
      role_id: roleId,
      state: formDataCache?.state,
      account: formDataCache?.account,
      name: formDataCache?.name,
      login_password: id ? formDataCache?.login_password : "",
      password:
        formDataCache?.password !== "" ? formDataCache?.password : undefined,
      day_limit: formDataCache?.day_limit,
      permission:
        selectedPermissions.length > 0 ? selectedPermissions.join("|") : "",
      creator_account: loginUser?.login_account,
      is_subaccount: true,
    };

    if (id) {
      try {
        const response = await updateUser(Number(id), payload);
        setIsLoading(false);
        if (response.success) {
          setSuccessDialogOpen(true);
        }
      } catch (error) {
        if (error instanceof AxiosError) {
          if (isEn) {
            if (
              error.response?.data?.message === "管理员密码与旧管理员密码不相符"
            ) {
              setErrorMessage(
                "The administrator password does not match the old administrator password."
              );
            } else {
              setErrorMessage(
                "Update failed, please check your old password or other information."
              );
            }
          } else {
            setErrorMessage(
              error.response?.data?.message ||
                "更新失败，请检查旧密码或其他信息"
            );
          }
        } else {
          setErrorMessage("An unexpected error occurred");
        }
        setIsLoading(false);
        setErrorDialogOpen(true);
      } finally {
        setIsLoading(false);
      }
    } else {
      try {
        const response = await createUser(payload);
        setIsLoading(false);
        if (response.success) {
          setSuccessDialogOpen(true);
        }
      } catch (error) {
        if (error instanceof AxiosError) {
          setErrorMessage(
            error.response?.data?.message || "创建失败，请检查信息"
          );
        } else {
          setErrorMessage("An unexpected error occurred");
        }
        setIsLoading(false);
        setErrorDialogOpen(true);
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div>
      {!errorDialogOpen && !successDialogOpen ? (
        <div>
          <form onSubmit={handleSubmit(onSubmitValidate)} className="space-y-6">
            <Controller
              name="state"
              control={control}
              render={({ field }) => (
                <SelectField
                  id="state"
                  label={t("saf_state")}
                  labelWidth={dynamicLabelWidth}
                  selectWidth="w-40"
                  options={[
                    { value: "offline", label: t("saf_offline") },
                    { value: "online", label: t("saf_online") },
                  ]}
                  register={register("state")}
                  value={field.value}
                  onChange={(val) => field.onChange(val)}
                />
              )}
            />

            <div className="flex-1 min-w-[500px] max-w-[500px]">
              <InputField
                id="account"
                label={t("saf_account")}
                labelWidth={dynamicLabelWidth}
                readOnly={!!id}
                placeholder={t("saf_acc_holder")}
                registerProps={register("account")}
                error={errors.account?.message}
              />
            </div>

            <div className="flex-1 min-w-[500px] max-w-[500px]">
              <InputField
                id="name"
                label={t("saf_name")}
                labelWidth={dynamicLabelWidth}
                registerProps={register("name")}
                error={errors.name?.message}
              />
            </div>

            {id && (
              <>
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="flex-1 min-w-[500px] max-w-[500px]">
                    <InputField
                      id="login_password"
                      label={t("saf_login_password")}
                      labelWidth={dynamicLabelWidth}
                      type="password"
                      registerProps={register("login_password")}
                      error={errors.login_password?.message}
                    />
                  </div>
                  <div className="flex items-center gap-2 whitespace-nowrap">
                    <Icons.question size={20} />
                    <span className="text-base text-black">
                      {t("saf_notice")}
                    </span>
                  </div>
                </div>
              </>
            )}
            <div className="flex-1 min-w-[500px] max-w-[500px]">
              <InputField
                id="password"
                label={t("saf_password")}
                labelWidth={dynamicLabelWidth}
                type="password"
                placeholder={t("saf_password_holder")}
                required={!id}
                registerProps={register("password")}
                error={errors.password?.message}
              />
            </div>
            <div className="flex-1 min-w-[500px] max-w-[500px]">
              <InputField
                id="confirm_password"
                label={t("saf_confirm_password")}
                labelWidth={dynamicLabelWidth}
                type="password"
                required={!id}
                registerProps={register("confirm_password")}
                error={errors.confirm_password?.message}
              />
            </div>
            <div className="flex-1 min-w-[500px] max-w-[500px]">
              <InputField
                id="day_limit"
                label={t("saf_day")}
                labelWidth={dynamicLabelWidth}
                type="number"
                min={1}
                max={90}
                placeholder={t("saf_day_holder")}
                registerProps={register("day_limit", { valueAsNumber: true })}
                error={errors.day_limit?.message}
              />
            </div>
            <div>
              <h2 className="font-semibold text-lg">{t("saf_control_item")}</h2>
              <Button
                variant="info"
                type="button"
                className="mt-1"
                onClick={handleSelectAll}
              >
                {t("saf_select_all")}
              </Button>
              <div className="mt-1 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                {groupedPermissions.map((group) => (
                  <div
                    key={group.key}
                    className="space-y-2 p-4"
                    style={{ backgroundColor: "rgba(0,0,0,0.1)" }}
                  >
                    <h3 className="font-medium text-lg">{t(group.value)}</h3>
                    {group.items.map((item) => (
                      <div key={item.key} className="flex items-center gap-3">
                        <CheckboxField
                          id={item.key}
                          checked={selectedPermissions.includes(item.key)}
                          onCheckedChange={() => togglePermission(item.key)}
                          className="h-4 w-4 bg-white"
                        />
                        <Label
                          htmlFor={item.key}
                          className="text-sm cursor-pointer"
                        >
                          {t(item.value)}
                        </Label>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <div
              className="flex justify-end gap-2 py-5 "
              style={{ backgroundColor: "rgba(0,0,0,0.1)" }}
            >
              <Button variant="info" type="submit" disabled={isLoading}>
                {isLoading ? (
                  <Icons.loader2 className="animate-spin" />
                ) : (
                  <Icons.save />
                )}
                {t("common_submit")}
              </Button>
              <Button
                variant="destructive"
                type="button"
                className="me-5 p-4"
                onClick={() => navigate("/admin/sub_account")}
              >
                <Icons.cross />
                {t("common_destructive")}
              </Button>
            </div>
          </form>
        </div>
      ) : (
        <div
          className={`min-h-screen flex flex-col items-center justify-center relative text-white ${
            errorDialogOpen || successDialogOpen
              ? "bg-gray-200"
              : "bg-[#483e39]"
          }`}
        >
          <ConfirmDialog
            open={errorDialogOpen}
            onClose={() => setErrorDialogOpen(false)}
            status="fail"
            message={errorMessage ?? ""}
          />
          <ConfirmDialog
            open={successDialogOpen}
            onClose={() => {
              setSuccessDialogOpen(false);
              reset();
              navigate("/admin/sub_account");
            }}
            status="success"
            message={id ? t("saf_succes_modify") : t("saf_succes_add")}
          />
        </div>
      )}
      <ConfirmDialog
        open={confirmDialogOpen}
        onClose={() => setConfirmDialogOpen(false)}
        onConfirm={onSubmit}
        status="confirm"
      />
    </div>
  );
};

export default Form;
