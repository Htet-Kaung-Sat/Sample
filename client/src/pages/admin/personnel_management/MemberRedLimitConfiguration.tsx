import { getUpperLevelAgentRangeLimit } from "@/api/admin/bet";
import { getUser } from "@/api/admin/user";
import {
  getUserRateLimits,
  saveUserRateLimits,
} from "@/api/admin/userRateLimit";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import InputField from "@/components/shared/InputField";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Icons } from "@/components/ui/icons";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useLoading } from "@/contexts/LoadingContext";
import { Role, UpperLevelAgentBetRange, UserRateLimitType } from "@/types";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

type FormValues = {
  account: string;
  role_name: string;
};

const RedLimitConfiguration = () => {
  const [searchParams] = useSearchParams();
  const userId = searchParams.get("id");

  const [betRange, setBetRange] = useState<UpperLevelAgentBetRange[]>([]);
  const [selectedRateLimits, setSelectedRateLimits] = useState<
    Record<number, number>
  >({});
  const [selectedCheckboxes, setSelectedCheckboxes] = useState<
    Record<number, boolean>
  >({});
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const { isLoading, setIsLoading } = useLoading();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isEn = i18n.language === "en";
  const [userRole, setUserRole] = useState<Role | null>(null);
  const [userRateLimitIds, setUserRateLimitIds] = useState<UserRateLimitType[]>(
    []
  );

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      account: "",
      role_name: "",
    },
  });

  const fetchMember = async () => {
    if (!userId) return;
    try {
      const data = await getUser(Number(userId));
      setUserRole(data.role ?? null);
      setValue("account", data.account);
      setValue(
        "role_name",
        isEn ? data.role?.name ?? "" : data.role?.chinese_name ?? ""
      );

      const creatorAccountFromUser = data.creator_account;

      if (creatorAccountFromUser) {
        await fetchUpperLevelAgentRateLimit(creatorAccountFromUser);
      }
    } catch (error) {
      toast.error("Failed to fetch user");
      console.error(error);
    }
  };

  const fetchUpperLevelAgentRateLimit = async (
    creator_account_param: string
  ) => {
    if (!creator_account_param) return;
    try {
      const res = await getUpperLevelAgentRangeLimit(creator_account_param);
      const ranges = res.data.agentBetLimitRanges || [];
      setBetRange(ranges);
    } catch (error) {
      toast.error("Failed to fetch bet ranges");
      console.error(error);
    }
  };

  const fetchUserRateLimits = async () => {
    if (!userId) return;
    try {
      const result = await getUserRateLimits(Number(userId));
      setUserRateLimitIds(result.data.userRateLimits || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch user rate limits");
    }
  };

  useEffect(() => {
    if (!betRange.length) return;

    const initialRadios: Record<string, number> = {};
    const initialCheckboxes: Record<number, boolean> = {};

    betRange.forEach((item) => {
      const exists = userRateLimitIds.some(
        (u) => u.rate_limit_id === item.rate_limit_id
      );

      if (exists || initialRadios[item.game_id] === undefined) {
        initialRadios[item.game_id] = item.rate_limit_id;
      }

      initialCheckboxes[item.rate_limit_id] = exists;
    });

    setSelectedRateLimits(initialRadios);
    setSelectedCheckboxes(initialCheckboxes);
  }, [betRange, userRateLimitIds]);

  useEffect(() => {
    if (!userId) return;
    fetchMember();
    fetchUserRateLimits();
  }, [userId, t]);

  const groupedBetRanges = useMemo(() => {
    const grouped: Record<number, UpperLevelAgentBetRange[]> = {};

    betRange.forEach((item) => {
      if (!grouped[item.game_id]) grouped[item.game_id] = [];
      grouped[item.game_id].push(item);
    });

    Object.values(grouped).forEach((arr) =>
      arr.sort((a, b) => a.rate_limit_id - b.rate_limit_id)
    );

    return grouped;
  }, [betRange]);

  const validateByGame = () => {
    for (const [gameIdStr, ranges] of Object.entries(groupedBetRanges)) {
      const gameId = Number(gameIdStr);

      if (userRole?.name === "member") {
        if (!selectedRateLimits[gameId]) {
          toast.error(`請選擇投注範圍 ${ranges[0].game_name}`);
          return false;
        }
      } else {
        const hasChecked = ranges.some(
          (r) => selectedCheckboxes[r.rate_limit_id]
        );
        if (!hasChecked) {
          toast.error(`請至少選擇一個投注範圍 ${ranges[0].game_name}`);
          return false;
        }
      }
    }
    return true;
  };

  const onSubmitValidate = () => setConfirmDialogOpen(true);

  const onSubmit = async () => {
    setErrorMessage(null);
    if (!validateByGame()) return;

    setIsLoading(true);
    try {
      const payload =
        userRole?.name === "member"
          ? {
              user_id: Number(userId),
              rate_limits: Object.entries(selectedRateLimits).map(
                ([game_id, rate_limit_id]) => ({
                  game_id: Number(game_id),
                  rate_limit_id,
                })
              ),
            }
          : {
              user_id: Number(userId),
              rate_limits: Object.keys(selectedCheckboxes)
                .filter(
                  (rate_limit_id) => selectedCheckboxes[Number(rate_limit_id)]
                )
                .map((rate_limit_id) => ({
                  rate_limit_id: Number(rate_limit_id),
                })),
            };

      const result = await saveUserRateLimits(payload);

      if (result.success) {
        setSuccessDialogOpen(true);
      } else {
        toast.error(result.message || "Failed to save rate limits");
        setErrorDialogOpen(true);
      }
    } catch (e: any) {
      setErrorMessage(e?.response?.data?.message || e?.message || "保存失败");
      setErrorDialogOpen(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <fieldset disabled={isLoading}>
        <form onSubmit={handleSubmit(onSubmitValidate)}>
          <div className="flex flex-col gap-4 w-200 p-5">
            <InputField
              id="account"
              label={t("rl_account")}
              readOnly
              registerProps={register("account")}
              error={errors.account?.message}
            />
            <InputField
              id="role_name"
              label={t("rl_role_name")}
              readOnly
              registerProps={register("role_name")}
            />

            <h3>{t("rl_bet_range")}</h3>
            {Object.entries(groupedBetRanges).map(([gameIdStr, ranges]) => {
              const gameId = Number(gameIdStr);
              const gameName = ranges[0].game_name;
              const gameEngName = ranges[0].game_eng_name;

              return (
                <div key={gameId} className="flex flex-row gap-12 items-start">
                  <Label className="text-sm font-medium w-20">
                    {isEn ? gameEngName : gameName}
                  </Label>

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
                      {ranges.map((range) => (
                        <div
                          key={range.rate_limit_id}
                          className="flex items-center gap-3"
                        >
                          <RadioGroupItem
                            value={range.rate_limit_id.toString()}
                            id={`rate-${gameId}-${range.rate_limit_id}`}
                          />
                          <Label
                            htmlFor={`rate-${gameId}-${range.rate_limit_id}`}
                          >
                            {range.bet_range}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  ) : (
                    <div className="flex flex-row gap-3">
                      {ranges.map((range) => (
                        <div
                          key={range.rate_limit_id}
                          className="flex items-center gap-3"
                        >
                          <Checkbox
                            checked={!!selectedCheckboxes[range.rate_limit_id]}
                            onCheckedChange={(checked) =>
                              setSelectedCheckboxes((prev) => ({
                                ...prev,
                                [range.rate_limit_id]: Boolean(checked),
                              }))
                            }
                            id={`checkbox-${range.rate_limit_id}`}
                          />
                          <Label htmlFor={`checkbox-${range.rate_limit_id}`}>
                            {range.bet_range}
                          </Label>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            <div className="mt-4 flex gap-3">
              <Button
                variant="secondary"
                type="button"
                onClick={() => {
                  if (userRole?.name === "member") {
                    navigate("/admin/user_management/member");
                  } else {
                    navigate("/admin/user_management/acting");
                  }
                }}
              >
                <Icons.undo2 /> {t("cancel")}
              </Button>
              <Button variant="info" type="submit">
                <Icons.save /> {t("common_submit")}
              </Button>
            </div>
          </div>
        </form>
      </fieldset>

      <ConfirmDialog
        open={confirmDialogOpen}
        onClose={() => setConfirmDialogOpen(false)}
        onConfirm={onSubmit}
        status="confirm"
        title="确认消息"
        message="确认保存投注区间？"
      />

      {userRole?.name === "member" ? (
        <ConfirmDialog
          open={successDialogOpen}
          onClose={() => navigate("/admin/user_management/member")}
          status="success"
          title="成功"
          message="保存成功"
        />
      ) : (
        <ConfirmDialog
          open={successDialogOpen}
          onClose={() => navigate("/admin/user_management/acting")}
          status="success"
          title="成功"
          message="保存成功"
        />
      )}

      <ConfirmDialog
        open={errorDialogOpen}
        onClose={() => {
          setErrorDialogOpen(false);
          setConfirmDialogOpen(false);
          setErrorMessage(null);
        }}
        status="fail"
        title="错误"
        message={errorMessage ?? "保存失败"}
      />
    </div>
  );
};

export default RedLimitConfiguration;
