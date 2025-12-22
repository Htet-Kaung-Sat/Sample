import { createContext, useContext, useEffect, useState } from "react";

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
  const commonAction = [
    { id: "topup", name: "充值" },
    { id: "changestatus", name: "修改状态" },
    { id: "changepassword", name: "修改密码" },
    { id: "cardlimit", name: "限红配置" },
    { id: "cardlimit1", name: "自动结算洗码" },
    { id: "cardlimit2", name: "自动结算返点" },
    { id: "changenickname", name: "修改昵称" },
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
