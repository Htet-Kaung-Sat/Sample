import { getUsers, userLockUnlock } from "@/api/admin/user";
import AgentTree from "@/components/shared/AgentTree ";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import InputField from "@/components/shared/InputField";
import { Button } from "@/components/ui/button";
import { useLoading } from "@/contexts/LoadingContext";
import { ModifyUser } from "@/types";
import { User } from "@/types/User";
import { getPublicIp } from "@/utils/PublicIp";
import { AxiosError } from "axios";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

const BasicInformation = () => {
  const stored = localStorage.getItem("loginUser");
  const loginUser: User | null = stored ? JSON.parse(stored) : null;
  const [locking, setLocking] = useState("");
  const [accountNo, setAccountNo] = useState(loginUser?.account);
  const [name, setName] = useState("");
  const [balance, setBalance] = useState("");
  const [bonusRate, setBonusRate] = useState("");
  const [shareRate, setShareRate] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [dialogMessage, setDialogMessage] = useState("");
  const [prohibited, setProhibited] = useState(false);
  const [illegal, setIllegal] = useState(false);
  const { isLoading, setIsLoading } = useLoading();
  const navigate = useNavigate();
  const didFetch = useRef(false);
  const { t, i18n } = useTranslation();
  const isEn = i18n.language === "en";
  const dynamicLabelWidth = isEn ? "md:w-36" : "md:w-20";

  useEffect(() => {
    if (!didFetch.current) {
      fetchInit(String(loginUser?.account));
      didFetch.current = true;
    }
  }, []);

  const fetchInit = async (account: string) => {
    try {
      setIsLoading(true);
      const res = await getUsers({ account: account });
      setName(String(res.data.users?.[0]?.name));
      setBalance(String(res.data.users?.[0]?.balance));
      setBonusRate(
        res.data.users?.[0]?.bonus_rate
          ? parseFloat(String(res.data.users[0].bonus_rate)) + "%"
          : ""
      );
      setShareRate(
        res.data.users?.[0]?.share_rate
          ? res.data.users?.[0]?.share_rate + "%"
          : ""
      );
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

  const handleConfirmLock = () => {
    setDialogMessage(t("bi_lock_message"));
    setTitle(t("bi_locking"));
    setLocking("locking");
    setConfirmDialogOpen(true);
  };

  const handleConfirmUnlock = () => {
    setDialogMessage(t("bi_unlock_message"));
    setTitle(t("bi_unlocking"));
    setLocking("normal");
    setConfirmDialogOpen(true);
  };

  const onSubmit = async () => {
    setConfirmDialogOpen(false);
    try {
      setIsLoading(true);
      const ip_location = await getPublicIp();
      const payload: ModifyUser = {
        account: String(accountNo),
        screen_name: "基本信息",
        ip_location: ip_location,
        locking: locking,
        event: "locking",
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
          setErrorMessage(error.response?.data?.message || t("bi_error_lock"));
        } else {
          setErrorMessage(t("bi_error_lock"));
        }
        setIsLoading(false);
        setErrorDialogOpen(true);
      }
    }
  };

  const handleAgentSearch = async (account: string) => {
    setAccountNo(account);
    fetchInit(account);
  };

  return (
    <div>
      {!illegal && !prohibited ? (
        <div>
          <div className="flex justify-start gap-2">
            <Button
              variant="info"
              className="bg-blue-400 sm:px-4 sm:py-2"
              disabled={isLoading}
              onClick={handleConfirmLock}
            >
              {t("bi_lock")}
            </Button>
            <Button
              variant="info"
              className="bg-blue-400 sm:px-4 sm:py-2"
              disabled={isLoading}
              onClick={handleConfirmUnlock}
            >
              {t("bi_unlock")}
            </Button>
          </div>
          <div className="mt-4 mx-3">
            <fieldset>
              <form className="space-y-4 w-full sm:w-2/3 md:w-1/2 lg:w-1/3">
                <InputField
                  id="account_no"
                  label={t("bi_account")}
                  labelWidth={dynamicLabelWidth}
                  type="text"
                  required={true}
                  value={accountNo}
                  readOnly
                />
                <InputField
                  id="name"
                  label={t("bi_name")}
                  labelWidth={dynamicLabelWidth}
                  type="text"
                  required={true}
                  defaultValue={name}
                  readOnly
                />
                <InputField
                  id="remaining_amount"
                  label={t("bi_balance")}
                  labelWidth={dynamicLabelWidth}
                  type="text"
                  required={false}
                  defaultValue={balance}
                  readOnly
                />
                <InputField
                  id="nickname"
                  label={t("bi_bonus")}
                  labelWidth={dynamicLabelWidth}
                  type="text"
                  required={false}
                  defaultValue={bonusRate}
                  readOnly
                />
                <InputField
                  id="accountFor"
                  label={t("bi_share")}
                  labelWidth={dynamicLabelWidth}
                  type="text"
                  required={false}
                  defaultValue={shareRate}
                  readOnly
                />
              </form>
            </fieldset>
          </div>
          <div className="mt-10">
            <AgentTree onSearch={handleAgentSearch} />
          </div>
          <ConfirmDialog
            open={errorDialogOpen}
            onClose={() => {
              setErrorDialogOpen(false);
              if (illegal) {
                setIllegal(false);
                navigate("/admin");
              }
            }}
            status="fail"
            message={errorMessage ?? ""}
          />
          <ConfirmDialog
            open={successDialogOpen}
            onClose={() => {
              setSuccessDialogOpen(false);
            }}
            status="success"
            message={t("bi_success_lock")}
          />
          <ConfirmDialog
            open={confirmDialogOpen}
            onClose={() => {
              setConfirmDialogOpen(false);
            }}
            onConfirm={onSubmit}
            status="confirm"
            title={title}
            message={dialogMessage}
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

export default BasicInformation;
