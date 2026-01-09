import "@/assets/css/personnel_management/AgentTree.css";
import { useEffect, useRef, useState } from "react";
import InputField from "./InputField";
import { Button } from "../ui/button";
import { checkExistOrNotAgents, getAgentTrees } from "@/api/admin/user";
import ConfirmDialog from "./ConfirmDialog";
import { useUserManagement } from "@/contexts/UserManagementContext";
import { User } from "@/types/User";
import { useTranslation } from "react-i18next";
import { useLoading } from "@/contexts/LoadingContext";
import { AxiosError } from "axios";
import { useNavigate } from "react-router-dom";

interface AgentTreePanelProps {
  onSearch: (
    account: string,
    commonPage?: number | undefined,
    commonPageSize?: number | undefined
  ) => void;
  commonPage?: number | undefined;
  commonPageSize?: number | undefined;
  refreshTrigger?: number;
}

const AgentTree: React.FC<AgentTreePanelProps> = ({
  onSearch,
  commonPage = 0,
  commonPageSize = 0,
  refreshTrigger = 0,
}) => {
  const stored = localStorage.getItem("loginUser");
  const loginUser: User | null = stored ? JSON.parse(stored) : null;
  const { setIsLoading } = useLoading();
  const {
    agents,
    setAgents,
    selected,
    setSelected,
    commonAccount,
    setCommonAccount,
  } = useUserManagement();
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [prohibited, setProhibited] = useState(false);
  const [illegal, setIllegal] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const navigate = useNavigate();
  const findAncestors = (accountId: string, agents: User[]): User[] => {
    let currentAgent = agents.find((a) => a.account === accountId);
    const path: User[] = [];
    while (currentAgent && currentAgent.creator_account) {
      const parent = agents.find(
        (a) => a.account === currentAgent?.creator_account
      );
      if (parent && parent.creator_account) {
        path.unshift(parent);
        currentAgent = parent;
      } else {
        break;
      }
    }
    return path;
  };

  const getAgentAndChildren = (
    accountId: string,
    agents: User[]
  ): { current: User | undefined; children: User[] } => {
    const current = agents.find((a) => a.account === accountId);
    const children = agents.filter((a) => a.creator_account === accountId);
    return { current, children };
  };

  const ancestors = findAncestors(selected, agents) ?? [];
  const { current: selectedAgent, children: selectedAgentChildren } =
    getAgentAndChildren(selected, agents);
  const selectedAgentForDisplay = selectedAgent
    ? {
        id: selectedAgent.account,
        children: selectedAgentChildren.map((c) => ({ id: c.account })),
      }
    : undefined;

  const ancestorsForDisplay = ancestors.map((a) => ({ id: a.account }));
  const didFetch = useRef(false);
  useEffect(() => {
    if (!didFetch.current && loginUser?.account) {
      const initialAccount =
        localStorage.getItem("upperUserAccount") ||
        selected ||
        loginUser.account;
      localStorage.removeItem("upperUserAccount");
      setSelected(initialAccount);
      fetchAgents(initialAccount);
      triggerSearch(initialAccount);
      onSearch(String(initialAccount), commonPage, commonPageSize);
      didFetch.current = true;
    }
  }, [commonPage, commonPageSize]);

  useEffect(() => {
    if (refreshTrigger > 0) {
      const initialAccount =
        localStorage.getItem("upperUserAccount") ||
        selected ||
        loginUser?.account;
      if (initialAccount) {
        triggerSearch(initialAccount);
      }
    }
  }, [refreshTrigger]);

  const triggerSearch = async (accountToSearch: string) => {
    setSelected(accountToSearch);
    setCommonAccount(accountToSearch);
    await fetchAgents(accountToSearch);
    onSearch(accountToSearch, commonPage, commonPageSize);
  };

  const handleSearchClick = async () => {
    setIsLoading(true);
    if (commonAccount === "") {
      if (loginUser?.account) {
        triggerSearch(loginUser?.account);
      }
      setIsLoading(false);
    } else {
      try {
        const res = await checkExistOrNotAgents({ account: commonAccount });
        if (res.data.users.length > 0) {
          triggerSearch(commonAccount);
        } else {
          setErrorMessage(t("no_data"));
          setErrorDialogOpen(true);
        }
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
            onSearch(commonAccount, commonPage, commonPageSize);
          } else if (error instanceof AxiosError) {
            setErrorMessage(t("no_data"));
          } else {
            setErrorMessage(t("no_data"));
          }
          setIsLoading(false);
          setErrorDialogOpen(true);
        }
      }
    }
  };

  const fetchAgents = async (searchAccount: string | undefined) => {
    try {
      const res = await getAgentTrees({
        account: searchAccount,
      });
      setAgents(res.data.users);
    } catch (error) {
      console.error("Fetch Error:", error);
    }
  };
  const { t, i18n } = useTranslation();
  const isEn = i18n.language === "en";
  const dynamicLabelWidth = isEn ? "md:w-26" : "md:w-16";

  return (
    <div>
      {!illegal && !prohibited ? (
        <div className="familyBox MarginTop10">
          <div className="flex mb-4 w-full md:w-1/2 lg:w-1/4">
            <InputField
              id="commonAccountInput"
              label={t("at_account")}
              labelWidth={dynamicLabelWidth}
              inputWidth="w-50"
              value={commonAccount}
              required={false}
              onChange={(e) => {
                setCommonAccount(e.target.value);
              }}
            />
            <Button
              className="ml-4 mt-1 flex-shrink-0"
              variant="info"
              size="sm"
              onClick={() => {
                handleSearchClick();
              }}
            >
              {t("at_search")}
            </Button>
          </div>
          <div className="familOneBox gap-4 items-center">
            {ancestorsForDisplay.map((a, idx) => (
              <div
                key={a.id}
                onClick={() => triggerSearch(String(a.id))}
                className={`familOne cursor-pointer ${
                  selected === a.id ? "FontRed" : ""
                }`}
                style={{ marginLeft: `${idx * 100}px`, marginBottom: "30px" }}
              >
                <div className="familBlock">
                  <div className="familBlockInner">
                    <div className="familBlockLineTxt">{a.id}</div>
                  </div>
                </div>
              </div>
            ))}

            {selectedAgentForDisplay && (
              <div
                key={selectedAgentForDisplay.id}
                onClick={() =>
                  triggerSearch(String(selectedAgentForDisplay.id))
                }
                className={`familOne cursor-pointer ${
                  selected === selectedAgentForDisplay.id ? "FontRed" : ""
                }`}
                style={{ marginLeft: `${ancestorsForDisplay.length * 100}px` }}
              >
                <div className="familBlock">
                  <div className="familBlockInner">
                    <div
                      className={`familBlockLineTxt ${
                        selected === selectedAgentForDisplay.id ? "FontRed" : ""
                      }`}
                    >
                      {selectedAgentForDisplay.id}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          {selectedAgentChildren.length > 0 && (
            <div
              className="familyTable Table"
              style={{
                width: `calc(100% - ${
                  (ancestorsForDisplay.length + 1) * 100
                }px)`,
                marginLeft: `${(ancestorsForDisplay.length + 1) * 100}px`,
              }}
            >
              <div className="flex flex-wrap">
                {selectedAgentChildren.map((child) => (
                  <div
                    key={child.account}
                    onClick={() => triggerSearch(String(child.account))}
                    className="familBlock cursor-pointer"
                    style={{
                      width: "calc(100%/4.3)",
                      marginRight: "20px",
                      marginBottom: "20px",
                    }}
                  >
                    <div className="familBlockInner">
                      <div className="familBlockLine">
                        <div
                          className={`familBlockLineTxt ${
                            selected === child.account ? "FontRed" : ""
                          }`}
                        >
                          {child.account}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          <ConfirmDialog
            open={errorDialogOpen}
            onClose={() => {
              setErrorDialogOpen(false);
              setCommonAccount("");
              if (loginUser?.account) {
                setSelected(loginUser?.account);
              }
              triggerSearch(String(loginUser?.account));
            }}
            status="fail"
            message={errorMessage ?? ""}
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

export default AgentTree;
