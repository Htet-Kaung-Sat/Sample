import { createContext, useContext, useState } from "react";

interface Action {
  id: string;
  name: string;
}
interface LoadingContextProps {
  isLoading: boolean;
  setIsLoading: (value: boolean) => void;
  actions: Action[];
}

const LoadingContext = createContext<LoadingContextProps>({
  isLoading: false,
  setIsLoading: () => {},
  actions: [],
});

export const LoadingProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [isLoading, setIsLoading] = useState(false);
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
      value={{ actions: commonAction, isLoading, setIsLoading }}
    >
      {children}
    </LoadingContext.Provider>
  );
};

export const useLoading = () => useContext(LoadingContext);
