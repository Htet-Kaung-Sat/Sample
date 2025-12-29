import { getUser, updateUser } from "@/api/admin/user";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import InputField from "@/components/shared/InputField";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";
import { useLoading } from "@/contexts/LoadingContext";
import { User } from "@/types/User";
import { ChangePasswordSchema } from "@/validation";
import { translateError } from "@/validation/messages/translateError";
import { yupResolver } from "@hookform/resolvers/yup";
import { AxiosError } from "axios";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { InferType } from "yup";

type FormValues = InferType<typeof ChangePasswordSchema>;

const ChangePassword = () => {
  const stored = localStorage.getItem("loginUser");
  const loginUser: User | null = stored ? JSON.parse(stored) : null;
  const [user, setUser] = useState<User | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [prohibited, setProhibited] = useState(false);
  const [illegal, setIllegal] = useState(false);
  const [formDataCache, setFormDataCache] = useState<FormValues | null>(null);
  const { isLoading, setIsLoading } = useLoading();
  const navigate = useNavigate();
  const didFetch = useRef(false);
  const { t, i18n } = useTranslation();
  const isEn = i18n.language === "en";
  const dynamicLabelWidth = isEn ? "md:w-50" : "md:w-28";

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: yupResolver(ChangePasswordSchema),
    mode: "onChange",
    defaultValues: {
      account: "",
      name: "",
      password: "",
      new_password: "",
      confirm_password: "",
    },
  });

  useEffect(() => {
    if (!didFetch.current) {
      fetchUser();
      didFetch.current = true;
    }
  }, []);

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
      };
      const response = await updateUser(user.id, filters);
      setIsLoading(false);
      if (response.success) {
        setSuccessDialogOpen(true);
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
          if (isEn) {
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
            setErrorMessage(
              error.response?.data?.message || t("cp_error_password")
            );
          }
        } else {
          setErrorMessage(t("cp_error_password"));
        }
        setIsLoading(false);
        setErrorDialogOpen(true);
      }
    }
  };

  return (
    <div>
      {!illegal && !prohibited ? (
        <div>
          <fieldset disabled={isLoading}>
            <form
              onSubmit={handleSubmit(onSubmitValidate)}
              className="space-y-6"
            >
              <div className="flex flex-col gap-4">
                <div className="w-full max-w-[500px]">
                  <InputField
                    id="account"
                    label={t("cp_account")}
                    labelWidth={dynamicLabelWidth}
                    type="text"
                    defaultValue={user?.account || ""}
                    readOnly
                    required={true}
                    horizontal={true}
                    registerProps={register("account")}
                    error={translateError(t, "cp_account", errors.account)}
                  />
                </div>
                <div className="w-full max-w-[500px]">
                  <InputField
                    id="name"
                    label={t("cp_name")}
                    labelWidth={dynamicLabelWidth}
                    type="text"
                    defaultValue={user?.name || ""}
                    required={true}
                    horizontal={true}
                    placeholder={t("cp_name")}
                    registerProps={register("name")}
                    error={translateError(t, "cp_name", errors.name)}
                  />
                </div>
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="flex-1 min-w-[200px] max-w-[500px]">
                    <InputField
                      id="password"
                      label={t("cp_password")}
                      labelWidth={dynamicLabelWidth}
                      type="password"
                      required={true}
                      horizontal={true}
                      placeholder={t("cp_password")}
                      registerProps={register("password")}
                      autocomplete="current-password"
                      error={translateError(t, "cp_password", errors.password)}
                    />
                  </div>
                  <div className="flex items-center gap-2 whitespace-nowrap">
                    <Icons.question size={20} />
                    <span className="text-base text-black">
                      {t("cp_notice")}
                    </span>
                  </div>
                </div>
                <div className="w-full max-w-[500px]">
                  <InputField
                    id="new_password"
                    label={t("cp_new_password")}
                    labelWidth={dynamicLabelWidth}
                    type="password"
                    required={true}
                    horizontal={true}
                    placeholder={t("cp_new_password")}
                    registerProps={register("new_password")}
                    autocomplete="new_password"
                    error={translateError(
                      t,
                      "cp_new_password",
                      errors.new_password
                    )}
                  />
                </div>
                <div className="w-full max-w-[500px]">
                  <InputField
                    id="confirm_password"
                    label={t("cp_confirm_password")}
                    labelWidth={dynamicLabelWidth}
                    type="password"
                    required={true}
                    horizontal={true}
                    placeholder={t("cp_confirm_password")}
                    registerProps={register("confirm_password")}
                    autocomplete="confirm_password"
                    error={translateError(
                      t,
                      "cp_confirm_password",
                      errors.confirm_password
                    )}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-4">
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
                  onClick={() => navigate("/admin")}
                >
                  <Icons.cross />
                  {t("common_destructive")}
                </Button>
              </div>
            </form>
          </fieldset>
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
              setIllegal(false);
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

export default ChangePassword;
