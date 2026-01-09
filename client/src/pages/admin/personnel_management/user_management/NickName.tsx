import { getUser, updateUser } from "@/api/admin/user";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import InputField from "@/components/shared/InputField";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";
import { useLoading } from "@/contexts/LoadingContext";
import { getPublicIp } from "@/utils/PublicIp";
import { NickNameSchema } from "@/validation/admin/NickNameSchema";
import { translateError } from "@/validation/messages/translateError";
import { yupResolver } from "@hookform/resolvers/yup";
import { AxiosError } from "axios";
import { useEffect, useRef, useState } from "react";
import { Resolver, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import { InferType } from "yup";
type FormValues = InferType<typeof NickNameSchema> & {
  account: string;
  screen_name: string;
  ip_location: string;
};

const NickName = () => {
  const [accountNo, setAccountNo] = useState("");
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
    resolver: yupResolver(NickNameSchema) as unknown as Resolver<FormValues>,
    defaultValues: {
      name: "",
    },
  });

  const fetchUser = async () => {
    try {
      setIsLoading(true);
      const data = await getUser(Number(id));
      setValue("name", String(data.name));
      setAccountNo(String(data?.account));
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
    setIsLoading(true);
    setConfirmDialogOpen(false);
    try {
      const ip_location = await getPublicIp();
      const payload = {
        account: accountNo,
        name: formDataCache?.name.trim(),
        ip_location: ip_location,
        screen_name: "修改昵称",
      };
      const response = await updateUser(Number(id), payload);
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
            error.response?.data?.message || t("nn_error_modify")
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
              <div className="w-100">
                <InputField
                  id="name"
                  label={t("nn_name")}
                  labelWidth={dynamicLabelWidth}
                  type="text"
                  required={true}
                  registerProps={register("name")}
                  error={translateError(t, "nn_name", errors.name)}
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
            message={t("nn_succes_modify")}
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

export default NickName;
