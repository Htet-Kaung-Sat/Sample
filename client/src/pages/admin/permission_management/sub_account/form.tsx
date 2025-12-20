import { getRoles } from "@/api/admin/role";
import { createUser, getUser, updateUser } from "@/api/admin/user";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import InputField from "@/components/shared/InputField";
import SelectField from "@/components/shared/SelectField";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Icons } from "@/components/ui/icons";
import { Label } from "@/components/ui/label";
import { useLoading } from "@/contexts/LoadingContext";
import { User } from "@/types";
import { subAccountSchema } from "@/validation/admin/subAccountSchema";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, useMemo, useState } from "react";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { InferType } from "yup";

type FormValues = InferType<typeof subAccountSchema> & {
  authUserId?: number;
};

type UserUpdatePayload = User & {
  oldPassword?: string;
  newPassword?: string;
  authUserId?: number;
};

const Form = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { isLoading, setIsLoading } = useLoading();
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [errorMessage] = useState<string | null>(null);
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);

  const stored = localStorage.getItem("loginUser");
  const loginUser: User | null = stored ? JSON.parse(stored) : null;
  const authUserId = loginUser?.id;
  const authUser = loginUser?.account;

  const [roleId, setRoleId] = useState<number | null>(null);

  const {
    register,
    control,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: yupResolver(subAccountSchema),
    mode: "onChange",
    defaultValues: {
      isUpdate: !!id,
      state: "online",
      account: "",
      name: "",
      password: "",
      oldPassword: "",
      confirmPassword: "",
      days_limit: 0,
      creator_account: authUser || undefined,
    },
  });

  const fetchRoles = async () => {
    try {
      const result = await getRoles({ roleNames: "sub_account" });
      const role = result.data.roles?.find(
        (r: { name: string }) => r.name === "sub_account"
      );
      setRoleId(role?.id ?? null);
    } catch (error) {
      toast.error("Something went wrong.");
      console.error("Failed to fetch roles", error);
    }
  };

  const fetchSubAccount = async () => {
    if (id) {
      try {
        const data = await getUser(Number(id));
        reset({
          isUpdate: true,
          name: data.name,
          account: data.account,
          state: data.state,
          days_limit: data.days_limit,
          oldPassword: "",
          password: "",
          confirmPassword: "",
          creator_account: authUser || "",
        });
        setSelectedPermissions(data.permissions?.split("|") || []);
        setRoleId(data.role_id ?? null);
      } catch (error) {
        toast.error("Failed to fetch sub-account data");
        console.error("Failed to fetch sub-account", error);
      }
    }
  };

  useEffect(() => {
    fetchRoles();
    fetchSubAccount();
  }, []);

  const permissionTitles = [
    { key: "management_permission", value: "管理權限" },
    { key: "personnel_management", value: "人員管理" },
    { key: "report_management", value: "報表管理" },
    { key: "system_management", value: "系統管理" },
  ];

  const permissions = [
    {
      parent: "management_permission",
      key: "change_password",
      value: "修改密碼",
    },
    {
      parent: "personnel_management",
      key: "user_management",
      value: "用戶管理",
    },
    { parent: "personnel_management", key: "user_search", value: "用戶搜索" },
    {
      parent: "personnel_management",
      key: "player_login_log",
      value: "玩家登錄日誌",
    },
    {
      parent: "personnel_management",
      key: "account_information",
      value: "帳戶信息",
    },
    { parent: "personnel_management", key: "online_player", value: "在線玩家" },
    {
      parent: "personnel_management",
      key: "personnel_management",
      value: "人員管理",
    },
    { parent: "report_management", key: "code_lookup", value: "壓碼查詢" },
    { parent: "report_management", key: "summary_report", value: "匯總報表" },
    { parent: "report_management", key: "tabletop_report", value: "台面報表" },
    { parent: "report_management", key: "boot_report", value: "靴報表" },
    { parent: "report_management", key: "daily_report", value: "每日報表" },
    { parent: "system_management", key: "operation_log", value: "操作日誌" },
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

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    if (!roleId || !authUser) return;

    setIsLoading(true);

    const payload: UserUpdatePayload = {
      role_id: roleId,
      state: data.state,
      account: data.account,
      name: data.name,
      days_limit: data.days_limit,
      permissions:
        selectedPermissions.length > 0 ? selectedPermissions.join("|") : "",
    };

    if (id) {
      if (authUserId) {
        payload.authUserId = authUserId;
      }
      if (!data.oldPassword) {
        toast.error("請輸入舊密碼");
        setIsLoading(false);
        return;
      }

      payload.oldPassword = data.oldPassword;

      if (data.newPassword || data.confirmPassword) {
        if (!data.newPassword || !data.confirmPassword) {
          toast.error("請正確填寫新密碼與確認新密碼");
          setIsLoading(false);
          return;
        }
        if (data.newPassword !== data.confirmPassword) {
          toast.error("新密碼與確認密碼不匹配");
          setIsLoading(false);
          return;
        }
        payload.newPassword = data.newPassword;
      }
      try {
        const response = await updateUser(Number(id), payload);
        navigate("/admin/sub_accounts", {
          state: { message: response.message },
        });
      } catch (err) {
        console.error(err);
        toast.error("更新失败，请检查旧密码或其他信息");
      } finally {
        setIsLoading(false);
      }
    } else {
      payload.password = data.password;
      try {
        const response = await createUser(payload);
        navigate("/admin/sub_accounts", {
          state: { message: response.message },
        });
      } catch (err) {
        console.error(err);
        toast.error("创建失败，请检查信息");
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Controller
          name="state"
          control={control}
          render={({ field }) => (
            <SelectField
              id="state"
              label="状态"
              selectWidth="w-40"
              options={[
                { value: "online", label: "上线" },
                { value: "offline", label: "下线" },
              ]}
              value={field.value}
              onChange={(val) => field.onChange(val)}
            />
          )}
        />

        <div className="flex-1 min-w-[500px] max-w-[500px]">
          <InputField
            id="account"
            label="帐号"
            readOnly={!!id}
            placeholder="至少4码 (创建後不可修改)"
            registerProps={register("account")}
            error={errors.account?.message}
          />
        </div>

        <div className="flex-1 min-w-[500px] max-w-[500px]">
          <InputField
            id="name"
            label="姓名"
            registerProps={register("name")}
            error={errors.name?.message}
          />
        </div>

        {!id && (
          <>
            <div className="flex-1 min-w-[500px] max-w-[500px]">
              <InputField
                id="password"
                label="密码"
                type="password"
                placeholder="至少8码"
                registerProps={register("password")}
                error={errors.password?.message}
              />
            </div>
            <div className="flex-1 min-w-[500px] max-w-[500px]">
              <InputField
                id="confirmPassword"
                label="确认密码"
                type="password"
                registerProps={register("confirmPassword")}
                error={errors.confirmPassword?.message}
              />
            </div>
          </>
        )}

        {id && (
          <>
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex-1 min-w-[500px] max-w-[500px]">
                <InputField
                  id="oldPassword"
                  label="旧密码"
                  type="password"
                  placeholder="请输入旧密码"
                  registerProps={register("oldPassword")}
                  error={errors.oldPassword?.message}
                />
              </div>
              <div className="flex items-center gap-2 whitespace-nowrap">
                <Icons.question size={20} />
                <span className="text-base text-black">
                  变更数据请输入後台登录密码。
                </span>
              </div>
            </div>
            <div className="flex-1 min-w-[500px] max-w-[500px]">
              <InputField
                id="newPassword"
                label="新密码"
                type="password"
                placeholder="至少8位"
                registerProps={register("newPassword")}
                error={errors.newPassword?.message}
              />
            </div>
            <div className="flex-1 min-w-[500px] max-w-[500px]">
              <InputField
                id="confirmPassword"
                label="确认新密码"
                type="password"
                registerProps={register("confirmPassword")}
                error={errors.confirmPassword?.message}
              />
            </div>
          </>
        )}
        <div className="flex-1 min-w-[500px] max-w-[500px]">
          <InputField
            id="days_limit"
            label="可查詢天數"
            type="number"
            min={1}
            max={90}
            placeholder="1-90的整数"
            registerProps={register("days_limit", { valueAsNumber: true })}
            error={errors.days_limit?.message}
          />
        </div>
        <div>
          <h2 className="font-semibold text-lg">可控制項目</h2>
          <Button
            variant="info"
            type="button"
            className="mt-3"
            onClick={handleSelectAll}
          >
            全选
          </Button>
          <div className="mt-2 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {groupedPermissions.map((group) => (
              <div
                key={group.key}
                className="space-y-2 p-4"
                style={{ backgroundColor: "rgba(0,0,0,0.1)" }}
              >
                <h3 className="font-medium text-lg">{group.value}</h3>
                {group.items.map((item) => (
                  <div key={item.key} className="flex items-center gap-3">
                    <Checkbox
                      id={item.key}
                      checked={selectedPermissions.includes(item.key)}
                      onCheckedChange={() => togglePermission(item.key)}
                      className="h-4 w-4 bg-white"
                    />
                    <Label
                      htmlFor={item.key}
                      className="text-sm cursor-pointer"
                    >
                      {item.value}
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
          <Button variant="info" className="me-3 p-4" type="submit">
            {isLoading ? (
              "提交中..."
            ) : (
              <>
                <Icons.save size={20} />
                确认送出
              </>
            )}
          </Button>
          <Button
            variant="destructive"
            type="button"
            className="me-5 p-4"
            onClick={() => navigate("/admin/sub_accounts")}
          >
            <Icons.cross />
            取消返回
          </Button>
        </div>
      </form>

      <ConfirmDialog
        open={errorDialogOpen}
        onClose={() => setErrorDialogOpen(false)}
        status="fail"
        title="错误消息"
        message={errorMessage ?? ""}
      />

      <ConfirmDialog
        open={successDialogOpen}
        onClose={() => {
          setSuccessDialogOpen(false);
          reset();
          setSelectedPermissions([]);
        }}
        status="success"
        title="确认消息"
        message="修改成功"
      />
    </div>
  );
};

export default Form;
