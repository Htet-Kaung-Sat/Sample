/* import { getUpperLevelAgentRangeLimit } from "@/api/admin/bet"; */
import { getUsers } from "@/api/admin/user";
import {
  getUpperUserRateLimits,
  mergeUserRateLimits,
} from "@/api/admin/user-rate-limit";
import InputField from "@/components/shared/InputField";
import { useLoading } from "@/contexts/LoadingContext";
import { NewUserRateLimitSave, RateLimit } from "@/types";
import { Role } from "@/types/Role";
import { Button } from "@/components/ui/button";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import { Icons } from "@/components/ui/icons";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import CheckboxField from "@/components/shared/CheckboxField";
import { useTranslation } from "react-i18next";
import { AxiosError } from "axios";
import { getPublicIp } from "@/utils/PublicIp";

type FormValues = {
  account: string;
  role_name: string;
};

const RedLimitConfiguration = () => {
  const [userRole, setUserRole] = useState<Role | null>(null);
  const [rateLimits, setRateLimits] = useState<RateLimit[]>([]);
  const [selectedRateLimits, setSelectedRateLimits] = useState<
    Record<number, number>
  >({});
  const [selectedCheckboxes, setSelectedCheckboxes] = useState<
    Record<number, boolean>
  >({});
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
  const marginLeft = isEn ? "ml-7" : "ml-10";

  useEffect(() => {
    if (!didFetch.current) {
      if (location.pathname.includes("agent")) {
        setPath("agent");
      } else if (location.pathname.includes("member")) {
        setPath("member");
      }
      fetchInit();
      didFetch.current = true;
    }
  }, []);

  const { register, handleSubmit, setValue } = useForm<FormValues>({
    defaultValues: {
      account: "",
      role_name: "",
    },
  });

  const fetchInit = async () => {
    try {
      setIsLoading(true);
      const payload = {
        id: Number(id),
        include: "role,userRateLimits",
      };
      const res = await getUsers(payload);
      setUserRole(res.data.users?.[0]?.role ?? null);
      setValue("account", String(res.data.users?.[0]?.account));
      setValue("role_name", res.data.users?.[0]?.role?.chinese_name ?? "");
      const res1 = await getUpperUserRateLimits({
        account: String(res.data.users?.[0]?.creator_account),
      });
      setRateLimits(res1.data.rateLimits);
      const initialRadios: Record<number, number> = {};
      const initialCheckboxes: Record<number, boolean> = {};
      res1.data.rateLimits.forEach((item) => {
        const exists =
          res.data.users?.[0]?.userRateLimits?.some(
            (u) => u.rate_limit_id === item.rate_limit_id
          ) ?? false;
        if (exists) {
          initialRadios[item.game_id] = item.rate_limit_id;
        }
        initialCheckboxes[item.rate_limit_id] = exists;
      });
      setSelectedRateLimits(initialRadios);
      setSelectedCheckboxes(initialCheckboxes);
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

  const groupedBetRates = useMemo(() => {
    const grouped: Record<number, RateLimit[]> = {};
    rateLimits.forEach((item) => {
      if (!grouped[item.game_id]) {
        grouped[item.game_id] = [];
      }
      grouped[item.game_id].push(item);
    });
    Object.values(grouped).forEach((arr) =>
      arr.sort((a, b) => a.rate_limit_id - b.rate_limit_id)
    );
    return grouped;
  }, [rateLimits]);

  const handleSelectAllBetRates = () => {
    const allRateLimitIds = rateLimits.map((limit) => limit.rate_limit_id);
    const isAllSelected =
      userRole?.name === "agent"
        ? allRateLimitIds.every((id) => selectedCheckboxes[id])
        : Object.keys(groupedBetRates).length ===
          Object.keys(selectedRateLimits).length;
    if (isAllSelected) {
      setSelectedCheckboxes({});
    } else {
      const newCheckboxes: Record<number, boolean> = {};
      rateLimits.forEach((item) => {
        newCheckboxes[item.rate_limit_id] = true;
      });
      setSelectedCheckboxes(newCheckboxes);
    }
  };

  const onSubmitValidate = () => setConfirmDialogOpen(true);

  const onSubmit = async () => {
    setConfirmDialogOpen(false);
    for (const [gameIdStr, rates] of Object.entries(groupedBetRates)) {
      const gameId = Number(gameIdStr);
      if (userRole?.name === "member") {
        if (!selectedRateLimits[gameId]) {
          if (rates[0].game_name === "牛牛") {
            setErrorMessage(`${t("rlc_rate_message")}${t("rlc_niuniu")}`);
          } else if (rates[0].game_name === "百家乐") {
            setErrorMessage(`${t("rlc_rate_message")}${t("rlc_baccarat")}`);
          } else if (rates[0].game_name === "龙虎斗") {
            setErrorMessage(`${t("rlc_rate_message")}${t("rlc_longhu")}`);
          }
          setErrorDialogOpen(true);
          return false;
        }
      } else {
        const hasChecked = rates.some(
          (r) => selectedCheckboxes[r.rate_limit_id]
        );
        if (!hasChecked) {
          if (rates[0].game_name === "牛牛") {
            setErrorMessage(`${t("rlc_rate_message")}${t("rlc_niuniu")}`);
          } else if (rates[0].game_name === "百家乐") {
            setErrorMessage(`${t("rlc_rate_message")}${t("rlc_baccarat")}`);
          } else if (rates[0].game_name === "龙虎斗") {
            setErrorMessage(`${t("rlc_rate_message")}${t("rlc_longhu")}`);
          }
          setErrorDialogOpen(true);
          return false;
        }
      }
    }
    setIsLoading(true);
    try {
      const ip_location = await getPublicIp();
      const payload: NewUserRateLimitSave =
        userRole?.name === "member"
          ? {
              user_id: Number(id),
              ip_location: ip_location,
              screen_name: "限红配置",
              rate_limits: Object.entries(selectedRateLimits).map(
                ([, rate_limit_id]) => ({
                  rate_limit_id,
                })
              ),
            }
          : {
              user_id: Number(id),
              ip_location: ip_location,
              screen_name: "限红配置",
              rate_limits: Object.keys(selectedCheckboxes)
                .filter(
                  (rate_limit_id) => selectedCheckboxes[Number(rate_limit_id)]
                )
                .map((rate_limit_id) => ({
                  rate_limit_id: Number(rate_limit_id),
                })),
            };
      const result = await mergeUserRateLimits(payload);
      setIsLoading(false);
      if (result.success) {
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
            error.response?.data?.message || t("rlc_error_message")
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
                <div className="w-200">
                  <InputField
                    id="account"
                    label={t("rlc_account")}
                    required={false}
                    readOnly
                    registerProps={register("account")}
                  />
                </div>
                <div className="w-200">
                  <InputField
                    id="role_name"
                    label={t("rlc_role_name")}
                    required={false}
                    readOnly
                    registerProps={register("role_name")}
                  />
                </div>
                <div className="flex items-center gap-4 mt-4">
                  <h3 className="font-medium">{t("rlc_bet_range")}</h3>
                  {userRole?.name === "agent" && (
                    <Button
                      type="button"
                      variant="info"
                      size="sm"
                      className={`h-7 px-2 text-xs ${marginLeft}`}
                      onClick={handleSelectAllBetRates}
                    >
                      {t("rlc_select_all")}
                    </Button>
                  )}
                </div>
                {Object.entries(groupedBetRates).map(([gameIdStr, rates]) => {
                  const gameId = Number(gameIdStr);
                  const gameName = rates[0].game_name;
                  const handleToggleGameAll = () => {
                    const allIdsInRow = rates.map((r) => r.rate_limit_id);
                    const isLineAllSelected = allIdsInRow.every(
                      (id) => !!selectedCheckboxes[id]
                    );
                    setSelectedCheckboxes((prev) => {
                      const next = { ...prev };
                      allIdsInRow.forEach((id) => {
                        next[id] = !isLineAllSelected;
                      });
                      return next;
                    });
                  };
                  return (
                    <div
                      key={gameId}
                      className="flex flex-row gap-12 items-start"
                    >
                      <Label className="text-sm font-medium w-full sm:w-17.5 md:w-17.5 lg:w-17.5">
                        {gameName === "牛牛"
                          ? t("rlc_niuniu")
                          : gameName === "百家乐"
                          ? t("rlc_baccarat")
                          : gameName === "龙虎斗"
                          ? t("rlc_longhu")
                          : gameName}
                      </Label>

                      {userRole?.name === "agent" && (
                        <Button
                          type="button"
                          variant="info"
                          size="sm"
                          className="h-5 px-2 text-xs"
                          onClick={handleToggleGameAll}
                        >
                          {t("rlc_select_all")}
                        </Button>
                      )}
                      {userRole?.name === "member" ? (
                        <RadioGroup
                          value={selectedRateLimits[gameId]?.toString() || ""}
                          onValueChange={(val) =>
                            setSelectedRateLimits((prev) => ({
                              ...prev,
                              [gameId]: Number(val),
                            }))
                          }
                          orientation="horizontal"
                        >
                          {rates.map((rate) => (
                            <div
                              key={rate.rate_limit_id}
                              className="flex items-center gap-3"
                            >
                              <RadioGroupItem
                                value={rate.rate_limit_id.toString()}
                                id={`rate-${gameId}-${rate.rate_limit_id}`}
                              />
                              <Label
                                htmlFor={`rate-${gameId}-${rate.rate_limit_id}`}
                              >
                                {rate.bet_rate}
                              </Label>
                            </div>
                          ))}
                        </RadioGroup>
                      ) : (
                        <div className="flex flex-row gap-3">
                          {rates.map((rate) => (
                            <div
                              key={rate.rate_limit_id}
                              className="flex items-center gap-3"
                            >
                              <CheckboxField
                                checked={
                                  !!selectedCheckboxes[rate.rate_limit_id]
                                }
                                onCheckedChange={(checked) =>
                                  setSelectedCheckboxes((prev) => ({
                                    ...prev,
                                    [rate.rate_limit_id]: Boolean(checked),
                                  }))
                                }
                                id={`checkbox-${rate.rate_limit_id}`}
                              />
                              <Label htmlFor={`checkbox-${rate.rate_limit_id}`}>
                                {rate.bet_rate}
                              </Label>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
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
            }}
            status="success"
            message={t("rlc_succes_modify")}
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

export default RedLimitConfiguration;
