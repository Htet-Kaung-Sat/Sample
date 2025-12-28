import { createContext, useContext, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

interface Action {
  id: string;
  name: string;
}
interface BalanceDetail {
  balance: string;
  total_balance: string;
  permission: string;
}
interface LoadingContextProps {
  isLoading: boolean;
  setIsLoading: (value: boolean) => void;
  actions: Action[];
  balance: string;
  totalBalance: string;
  permission: string;
  updateBalances: (bal: string, total: string, permit: string) => void;
}

const LoadingContext = createContext<LoadingContextProps>({
  isLoading: false,
  setIsLoading: () => {},
  actions: [],
  balance: "0",
  totalBalance: "0",
  permission: "",
  updateBalances: () => {},
});

export const LoadingProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [balance, setBalance] = useState("0");
  const [totalBalance, setTotalBalance] = useState("0");
  const [permission, setPermission] = useState("");
  const updateBalances = (bal: string, total: string, permit: string) => {
    setBalance(bal);
    setTotalBalance(total);
    setPermission(permit);
  };
  useEffect(() => {
    const handleUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<BalanceDetail>;
      if (customEvent.detail) {
        updateBalances(
          customEvent.detail.balance,
          customEvent.detail.total_balance,
          customEvent.detail.permission
        );
      }
    };
    window.addEventListener("balanceUpdate", handleUpdate);
    return () => window.removeEventListener("balanceUpdate", handleUpdate);
  }, []);
  const { t } = useTranslation();
  const commonAction = [
    { id: "user_topup", name: t("topup") },
    { id: "user_modify_status", name: t("modify_status") },
    { id: "user_change_password", name: t("change_password") },
    { id: "bet_limit_config", name: t("bet_limit_config") },
    { id: "auto_settle_wash_code", name: t("auto_settle_wash_code") },
    { id: "auto_settle_rebate", name: t("auto_settle_rebate") },
    { id: "user_change_name", name: t("change_name") },
    { id: "info_update", name: t("info_update") },
  ];

  return (
    <LoadingContext.Provider
      value={{
        actions: commonAction,
        isLoading,
        setIsLoading,
        balance,
        totalBalance,
        permission,
        updateBalances,
      }}
    >
      {children}
    </LoadingContext.Provider>
  );
};

export const useLoading = () => useContext(LoadingContext);
