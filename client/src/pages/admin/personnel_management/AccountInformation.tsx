import { getUser } from "@/api/admin/user";
import { getBetRateLimits } from "@/api/admin/user-rate-limit";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import { useLoading } from "@/contexts/LoadingContext";
import { BetRateLimit } from "@/types";
import { User } from "@/types/User";
import { formatLocalDateTime } from "@/utils/DateFormat";
import { AxiosError } from "axios";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

const AccountInformation = () => {
  const stored = localStorage.getItem("loginUser");
  const loginUser: User | null = stored ? JSON.parse(stored) : null;
  const [user, setUser] = useState<User | null>(null);
  const [betRateLimits, setBetRateLimits] = useState<BetRateLimit[] | null>(
    null
  );
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [prohibited, setProhibited] = useState(false);
  const [illegal, setIllegal] = useState(false);
  const didFetch = useRef(false);
  const { setIsLoading } = useLoading();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isEn = i18n.language === "en";
  const dynamicLabelWidth = isEn
    ? "w-44 shrink-0 font-medium"
    : "w-32 shrink-0 font-medium";

  useEffect(() => {
    if (!didFetch.current) {
      const fetchInit = async () => {
        try {
          setIsLoading(true);
          const data = await getUser(Number(loginUser?.id));
          setUser(data);
          const result = await getBetRateLimits({ id: Number(loginUser?.id) });
          setBetRateLimits(result.data.betRateLimits);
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
        didFetch.current = true;
      };
      fetchInit();
    }
  }, []);

  const InfoRow = ({
    label,
    value,
    isPercent,
  }: {
    label: string;
    value: string | number | null | undefined;
    isPercent?: boolean;
  }) => (
    <div className="flex py-1 items-start">
      <div className={dynamicLabelWidth}>{label}</div>
      <div className="flex-1 break-all">
        {value !== null && value !== undefined
          ? isPercent
            ? `${value}%`
            : value
          : "-"}
      </div>
    </div>
  );

  return (
    <div>
      {!illegal && !prohibited ? (
        <div className="w-full p-1">
          {!user ? null : (
            <>
              <InfoRow label={t("ai_id")} value={user.id} />
              <InfoRow label={t("ai_account")} value={user.account} />
              <InfoRow label={t("ai_name")} value={user.name} />
              <InfoRow
                label={t("ai_account_status")}
                value={
                  user.state === "suspension"
                    ? t("common_suspension")
                    : user.state === "freeze"
                    ? t("common_freeze")
                    : user.locking === "locking"
                    ? t("common_locking")
                    : t("common_normal")
                }
              />
              <InfoRow label={t("ai_balance")} value={user.balance} />
              <InfoRow
                label={t("ai_register_time")}
                value={formatLocalDateTime(String(user?.createdAt))}
              />
              <InfoRow
                label={t("ai_share_rate")}
                value={parseFloat(String(user.share_rate))}
                isPercent
              />
              <InfoRow
                label={t("ai_share_type")}
                value={
                  user.share_type ? t("ai_share_true") : t("ai_share_false")
                }
              />
              <InfoRow
                label={t("ai_bonus_rate")}
                value={parseFloat(String(user.bonus_rate))}
                isPercent
              />
              <InfoRow
                label={t("ai_bonus_type")}
                value={
                  user.bonus_type === "both"
                    ? t("ai_bonus_two")
                    : t("ai_bonus_one")
                }
              />
            </>
          )}

          <h2 className="my-2">{t("ai_bet_range")}</h2>

          {betRateLimits && (
            <div className="space-y-6 w-full">
              {Object.entries(
                betRateLimits.reduce((acc, bet) => {
                  const key = bet.id;
                  if (!acc[key]) acc[key] = [];
                  acc[key].push(bet);
                  return acc;
                }, {} as Record<string, BetRateLimit[]>)
              )
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([gameName, gameBets]) => {
                  const rangeGroups = Object.entries(
                    gameBets.reduce((acc, bet) => {
                      const key = `${bet.game_min_bet}-${bet.game_max_bet}`;
                      if (!acc[key]) acc[key] = [];
                      acc[key].push(bet);
                      return acc;
                    }, {} as Record<string, BetRateLimit[]>)
                  ).sort(([a], [b]) => {
                    const aMin = Number(a.split("-")[0]);
                    const bMin = Number(b.split("-")[0]);
                    return aMin - bMin;
                  });

                  return (
                    <div key={gameName}>
                      <div className="text-lg">
                        {gameBets[0].game_name === "牛牛"
                          ? t("ai_niuniu")
                          : gameBets[0].game_name === "百家乐"
                          ? t("ai_baccarat")
                          : gameBets[0].game_name === "龙虎斗"
                          ? t("ai_longhu")
                          : ""}
                      </div>

                      {rangeGroups.map(([range, bets]) => (
                        <div key={range}>
                          <div className="mb-1">{range}</div>

                          <div className="w-full">
                            <table className="table-auto border-collapse my-0 border text-center ">
                              <thead>
                                <tr>
                                  {bets.map((bet, index) => (
                                    <th
                                      key={index}
                                      className="border m-0 px-1 font-normal"
                                    >
                                      {t(bet.bet_key)}
                                    </th>
                                  ))}
                                </tr>
                              </thead>

                              <tbody>
                                <tr>
                                  {bets.map((bet, index) => (
                                    <td
                                      key={index}
                                      className="border m-0 px-1 font-normal"
                                    >
                                      {bet.result_max_bet}
                                    </td>
                                  ))}
                                </tr>
                                <tr>
                                  {bets.map((bet, index) => (
                                    <td
                                      key={index}
                                      className="border m-0 px-1 font-normal"
                                    >
                                      {bet.result_min_bet}
                                    </td>
                                  ))}
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })}
            </div>
          )}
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

export default AccountInformation;
