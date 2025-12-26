import { getUser, updateUser } from "@/api/admin/user";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import InputField from "@/components/shared/InputField";
import SelectField from "@/components/shared/SelectField";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";
import { useLoading } from "@/contexts/LoadingContext";
import { User } from "@/types/User";
import { UpdateUserSchema } from "@/validation/admin/UpdateUserSchema";
import { yupResolver } from "@hookform/resolvers/yup";
import { AxiosError } from "axios";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { InferType } from "yup";

const InfoUpdate = () => {
  type FormValues = InferType<typeof UpdateUserSchema>;
  const stored = localStorage.getItem("loginUser");
  const { isLoading, setIsLoading } = useLoading();
  const loginUser: User | null = stored ? JSON.parse(stored) : null;
  const [user, setUser] = useState<User | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { t, i18n } = useTranslation();
  const isEng = i18n.language === "en";
  const dynamicLabelWidth = isEng ? "md:w-50" : "md:w-28";
  const [refreshKey, setRefreshKey] = useState(0);
  const [formDataCache, setFormDataCache] = useState<FormValues | null>(null);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);

  const fetchUser = async () => {
    setErrorMessage(null);
    if (!loginUser?.login_id) return;
    try {
      const data = await getUser(Number(loginUser.login_id));
      setUser(data);
      reset({
        account: data.account || "",
        name: data.name || "",
        password: "",
        new_password: "",
        confirm_password: "",
      });
    } catch (error) {
      setErrorMessage(String(error));
      setErrorDialogOpen(true);
    }
  };

  useEffect(() => {
    fetchUser();
  }, [refreshKey]);

  const {
    register,
    control,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: yupResolver(UpdateUserSchema),
    mode: "onChange",
    defaultValues: {
      account: "",
      name: "",
      password: "",
      new_password: "",
      confirm_password: "",
    },
  });

  const onSubmitValidate = (data: FormValues) => {
    setFormDataCache(data);
    setConfirmDialogOpen(true);
  };

  const onSubmit = async () => {
    setConfirmDialogOpen(false);
    if (!user?.id) {
      return;
    }
    setIsLoading(true);
    try {
      const filters = {
        name: formDataCache?.name,
        account: formDataCache?.account,
        oldPassword: formDataCache?.password?.trim(),
        password: formDataCache?.new_password?.trim(),
        status: formDataCache?.status,
        state: formDataCache?.state,
      };
      const response = await updateUser(user.id, filters);
      setIsLoading(false);
      if (response.success) {
        setRefreshKey((v) => v + 1);
        setSuccessDialogOpen(true);
      }
    } catch (error) {
      if (error instanceof AxiosError) {
        if (isEng) {
          if (
            error.response?.data?.message === "管理员密码与旧管理员密码不相符"
          ) {
            setErrorMessage(
              "The administrator password does not match the old administrator password."
            );
          } else {
            setErrorMessage("Password change failed.");
          }
        } else {
          setErrorMessage(error.response?.data?.message || "修改密码失败");
        }
      } else {
        setErrorMessage("An unexpected error occurred");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit(onSubmitValidate)} className="space-y-6">
        <div className="flex flex-col gap-4">
          <div className="w-full max-w-[600px]">
            <InputField
              id="account"
              label={t("cp_account")}
              type="text"
              defaultValue={user?.account || ""}
              labelWidth={dynamicLabelWidth}
              readOnly
              required={true}
              horizontal={true}
              registerProps={register("account")}
              error={errors.account?.message}
            />
          </div>
          <div className="w-full max-w-[600px]">
            <InputField
              id="name"
              label={t("cp_name")}
              type="text"
              labelWidth={dynamicLabelWidth}
              required={true}
              horizontal={true}
              placeholder={t("cp_name")}
              registerProps={register("name")}
              error={errors.name?.message}
            />
          </div>
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex-1 min-w-[200px] max-w-[600px]">
              <InputField
                id="password"
                label={t("cp_password")}
                type="password"
                required={true}
                labelWidth={dynamicLabelWidth}
                horizontal={true}
                placeholder={t("cp_password")}
                autocomplete="current-password"
                registerProps={register("password")}
                error={errors.password?.message}
              />
            </div>
            <div className="flex items-center gap-2 whitespace-nowrap">
              <Icons.question size={20} />
              <span className="text-base text-black">{t("cp_notice")}</span>
            </div>
          </div>
          <div className="w-full max-w-[600px]">
            <InputField
              id="new_password"
              label={t("cp_new_password")}
              type="password"
              required={true}
              horizontal={true}
              labelWidth={dynamicLabelWidth}
              placeholder={t("cp_new_password")}
              autocomplete="new_password"
              registerProps={register("new_password")}
              error={errors.new_password?.message}
            />
          </div>
          <div className="w-full max-w-[600px]">
            <InputField
              id="confirm_password"
              label={t("cp_confirm_password")}
              type="password"
              required={true}
              labelWidth={dynamicLabelWidth}
              horizontal={true}
              placeholder={t("cp_confirm_password")}
              autocomplete="confirm_password"
              registerProps={register("confirm_password")}
              error={errors.confirm_password?.message}
            />
          </div>
          <div className="w-full max-w-[600px]">
            <Controller
              name="state"
              control={control}
              render={({ field }) => (
                <SelectField
                  id="state"
                  label={t("saf_state")}
                  labelWidth={dynamicLabelWidth}
                  options={[
                    { value: "normal", label: t("common_normal") },
                    { value: "suspension", label: t("common_suspension") },
                    { value: "freeze", label: t("common_freeze") },
                  ]}
                  register={register("state")}
                  value={field.value}
                  onChange={(val) => field.onChange(val)}
                  error={errors.state?.message}
                  placeholder={t("please_select")}
                />
              )}
            />
          </div>
          <div className="w-full max-w-[600px]">
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <SelectField
                  id="status"
                  label={t("us_status")}
                  labelWidth={dynamicLabelWidth}
                  options={[
                    { value: "offline", label: t("saf_offline") },
                    { value: "online", label: t("saf_online") },
                  ]}
                  register={register("status")}
                  value={field.value}
                  onChange={(val) => field.onChange(val)}
                  error={errors.status?.message}
                  placeholder={t("please_select")}
                />
              )}
            />
          </div>
          <div className="flex justify-start gap-2 mt-4">
            <Button variant="info" type="submit" disabled={isLoading}>
              {isLoading ? (
                <Icons.loader2 className="animate-spin" />
              ) : (
                <Icons.save />
              )}
              {t("common_submit")}
            </Button>
            <Button variant="destructive" type="button" onClick={() => reset()}>
              <Icons.cross />
              {t("common_destructive")}
            </Button>
          </div>
        </div>
      </form>
      <ConfirmDialog
        open={errorDialogOpen}
        onClose={() => {
          setErrorDialogOpen(false);
        }}
        status="fail"
        message={errorMessage ?? ""}
      />
      <ConfirmDialog
        open={successDialogOpen}
        onClose={() => {
          setSuccessDialogOpen(false);
          reset();
        }}
        status="success"
        message={t("cp_success_password")}
      />
      <ConfirmDialog
        open={confirmDialogOpen}
        onClose={() => {
          setConfirmDialogOpen(false);
        }}
        onConfirm={onSubmit}
        status="confirm"
      />
    </div>
  );
};

export default InfoUpdate;
