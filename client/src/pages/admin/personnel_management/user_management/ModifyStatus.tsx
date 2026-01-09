import { getUser, userLockUnlock } from "@/api/admin/user";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import InputField from "@/components/shared/InputField";
import SelectField from "@/components/shared/SelectField";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";
import { useLoading } from "@/contexts/LoadingContext";
import { getPublicIp } from "@/utils/PublicIp";
import { ModifyStatusSchema } from "@/validation/admin/ModifyStatusSchema";
import { translateError } from "@/validation/messages/translateError";
import { yupResolver } from "@hookform/resolvers/yup";
import { AxiosError } from "axios";
import { useEffect, useRef, useState } from "react";
import { Resolver, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import { InferType } from "yup";

type FormValues = InferType<typeof ModifyStatusSchema> & {
  screen_name: string;
  ip_location: string;
  event: string;
};

const ModifyStatus = () => {
  const [formDataCache, setFormDataCache] = useState<FormValues | null>(null);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [path, setPath] = useState("");
  const [prohibited, setProhibited] = useState(false);
  const [illegal, setIllegal] = useState(false);
  const { isLoading, setIsLoading } = useLoading();
  const { id } = useParams();
  const navigate = useNavigate();
  const didFetch = useRef(false);
  const { t, i18n } = useTranslation();
  const isEn = i18n.language === "en";
  const dynamicLabelWidth = isEn ? "md:w-28" : "md:w-20";
  const states = [
    { value: "normal", label: t("common_normal") },
    { value: "suspension", label: t("common_suspension") },
    { value: "freeze", label: t("common_freeze") },
  ];
  const lockings = [
    { value: "normal", label: t("common_normal") },
    { value: "locking", label: t("common_locking") },
  ];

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
      ModifyStatusSchema
    ) as unknown as Resolver<FormValues>,
    defaultValues: {
      account: "",
      state: "",
      locking: "",
    },
  });

  const fetchUser = async () => {
    try {
      setIsLoading(true);
      const data = await getUser(Number(id));
      setValue("account", String(data.account));
      setValue("state", data.state ?? "normal");
      setValue("locking", data.locking ?? "normal");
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
        state: formDataCache?.state ? formDataCache?.state : "normal",
        locking: formDataCache?.locking ? formDataCache?.locking : "normal",
        ip_location: ip_location,
        screen_name: "修改状态",
        event: "state",
      };
      const response = await userLockUnlock(payload);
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
            error.response?.data?.message || t("ms_error_message")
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
                    label={t("ms_account")}
                    labelWidth={dynamicLabelWidth}
                    type="text"
                    required={false}
                    disabled={true}
                    registerProps={register("account")}
                    error={translateError(t, "ms_account", errors.account)}
                  />
                </div>
                <div className="w-100">
                  <SelectField
                    id="state"
                    label={t("ms_state")}
                    labelWidth={dynamicLabelWidth}
                    options={states.map((d) => ({
                      value: String(d.value),
                      label: d.label ?? "",
                    }))}
                    register={register("state")}
                    error={translateError(t, "ms_state", errors.state)}
                  />
                </div>
                <div className="w-100">
                  <SelectField
                    id="locking"
                    label={t("ms_lock")}
                    labelWidth={dynamicLabelWidth}
                    options={lockings.map((d) => ({
                      value: String(d.value),
                      label: d.label ?? "",
                    }))}
                    register={register("locking")}
                    error={translateError(t, "ms_lock", errors.locking)}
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
            message={t("ms_succes_modify")}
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

export default ModifyStatus;
