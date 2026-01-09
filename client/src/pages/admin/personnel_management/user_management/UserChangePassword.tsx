import { getUser, updateUser } from "@/api/admin/user";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import InputField from "@/components/shared/InputField";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";
import { useLoading } from "@/contexts/LoadingContext";
import { User } from "@/types/User";
import { getPublicIp } from "@/utils/PublicIp";
import { UserChangePasswordSchema } from "@/validation/admin/UserChangePasswordSchema";
import { translateError } from "@/validation/messages/translateError";
import { yupResolver } from "@hookform/resolvers/yup";
import { AxiosError } from "axios";
import { useEffect, useRef, useState } from "react";
import { Resolver, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import { InferType } from "yup";

type FormValues = InferType<typeof UserChangePasswordSchema> & {
  screen_name: string;
  ip_location: string;
};

const UserChangePassword = () => {
  const [user, setUser] = useState<User | null>(null);
  const [formDataCache, setFormDataCache] = useState<FormValues | null>(null);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [path, setPath] = useState("");
  const { isLoading, setIsLoading } = useLoading();
  const [prohibited, setProhibited] = useState(false);
  const [illegal, setIllegal] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();
  const didFetch = useRef(false);
  const { t, i18n } = useTranslation();
  const isEn = i18n.language === "en";
  const dynamicLabelWidth = isEn ? "md:w-40" : "md:w-20";

  useEffect(() => {
    if (!didFetch.current) {
      if (location.pathname.includes("agent")) {
        setPath("agent");
      } else if (location.pathname.includes("member")) {
        setPath("member");
      }
      fetchUser();
      didFetch.current = true;
    }
  }, []);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    reset,
  } = useForm<FormValues>({
    resolver: yupResolver(
      UserChangePasswordSchema
    ) as unknown as Resolver<FormValues>,
    defaultValues: {
      account: "",
      password: "",
      confirm_password: "",
    },
  });

  const fetchUser = async () => {
    try {
      setIsLoading(true);
      const data = await getUser(Number(id));
      setUser(data);
      setValue("account", String(data.account));
      setIsLoading(false);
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
    setConfirmDialogOpen(true);
    setFormDataCache(data);
  };

  const onSubmit = async () => {
    setConfirmDialogOpen(false);
    setIsLoading(true);
    try {
      const ip_location = await getPublicIp();
      const payload: FormValues = {
        account: formDataCache?.account ? formDataCache?.account : "",
        password: formDataCache?.password?.trim()
          ? formDataCache?.password?.trim()
          : "",
        ip_location: ip_location,
        screen_name: "修改密码",
      };
      const response = await updateUser(Number(user?.id), payload);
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
          setErrorMessage(
            error.response?.data?.message || t("ucp_error_message")
          );
        } else {
          setErrorMessage(String(error));
        }
        setErrorDialogOpen(true);
        setIsLoading(false);
      }
    }
  };

  return (
    <div>
      {!illegal && !prohibited ? (
        <div>
          <fieldset disabled={isLoading}>
            <form onSubmit={handleSubmit(onSubmitValidate)}>
              <div className="flex flex-col gap-4 p-5">
                <div className="w-100">
                  <InputField
                    id="account"
                    label={t("ucp_account")}
                    labelWidth={dynamicLabelWidth}
                    type="text"
                    required={false}
                    readOnly
                    registerProps={register("account")}
                    error={translateError(t, "ucp_account", errors.account)}
                  />
                </div>
                <div className="w-100">
                  <InputField
                    id="password"
                    label={t("ucp_password")}
                    labelWidth={dynamicLabelWidth}
                    type="password"
                    required={true}
                    placeholder={t("ucp_password_holder")}
                    registerProps={register("password")}
                    error={translateError(t, "ucp_password", errors.password)}
                  />
                </div>
                <div className="w-100">
                  <InputField
                    id="confirm_password"
                    label={t("ucp_confirm_password")}
                    labelWidth={dynamicLabelWidth}
                    type="password"
                    registerProps={register("confirm_password")}
                    required={false}
                    error={translateError(
                      t,
                      "ucp_confirm_password",
                      errors.confirm_password
                    )}
                  />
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
                    onClick={() => {
                      if (location.pathname.includes("user_search")) {
                        navigate(`/admin/user_search`);
                      } else {
                        navigate(`/admin/user_management/${path}`);
                      }
                    }}
                  >
                    <Icons.cross />
                    {t("common_destructive")}
                  </Button>
                </div>
              </div>
            </form>
          </fieldset>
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
              fetchUser();
            }}
            status="success"
            message={t("ucp_succes_modify")}
          />
          <ConfirmDialog
            open={confirmDialogOpen}
            onClose={() => setConfirmDialogOpen(false)}
            onConfirm={onSubmit}
            status="confirm"
          />
        </div>
      ) : (
        <div
          className={`min-h-screen flex flex-col items-center justify-center relative text-white ${
            errorDialogOpen ? "bg-gray-200" : "bg-[#01012e]"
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

export default UserChangePassword;
