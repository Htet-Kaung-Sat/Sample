import { getBetLimitRange } from "@/api/admin/bet";
import { getUser } from "@/api/admin/user";
import { useLoading } from "@/contexts/LoadingContext";
import { BetLimitRange, User } from "@/types";
import { format } from "date-fns";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

const AccountInformation = () => {
  const [user, setUser] = useState<User | null>(null);
  const [betLimitRange, setBetLimitRange] = useState<BetLimitRange[] | null>(
    null
  );
  const stored = localStorage.getItem("loginUser");
  const authUser: User | null = stored ? JSON.parse(stored) : null;
  const { setIsLoading } = useLoading();
  const { t, i18n } = useTranslation();
  const isEn = i18n.language === "en";

  useEffect(() => {
    if (!authUser?.id) return;
    const fetchBetLimitRange = async () => {
      try {
        setIsLoading(true);
        const result = await getBetLimitRange(Number(authUser.id));
        setBetLimitRange(result.data.betLimitRanges);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBetLimitRange();
  }, []);

  useEffect(() => {
    if (!authUser?.id) return;
    const fetchUser = async () => {
      try {
        setIsLoading(true);
        const data = await getUser(Number(authUser.id));
        setUser(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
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
    <div className="flex py-1">
      <div className="whitespace-nowrap mr-2">{label}</div>
      <div>
        {value !== null && value !== undefined
          ? isPercent
            ? `${value}%`
            : value
          : "-"}
      </div>
    </div>
  );

  return (
    <>
      <div className="w-full p-1">
        {!user ? null : (
          <>
            <InfoRow label={t("ai_id") + " :"} value={user.id} />
            <InfoRow label={t("ai_account") + " :"} value={user.account} />
            <InfoRow label={t("ai_name") + " :"} value={user.name} />
            <InfoRow
              label={t("ai_account_status") + " :"}
              value={user.status}
            />
            <InfoRow label={t("ai_balance") + " :"} value={user.balance} />
            <InfoRow
              label={t("ai_register_time") + " :"}
              value={format(new Date(user.createdAt), "yyyy-MM-dd HH:mm:ss")}
            />
            <InfoRow label={t("ai_share_ratio")} value={user.share} isPercent />
            <InfoRow label={t("ai_reset_type")} value={user.code_type} />
            <InfoRow
              label={t("ai_wash_code_ratio")}
              value={user.commission}
              isPercent
            />
            <InfoRow label={t("ai_wash_code_type")} value={user.code_type} />
          </>
        )}

        <h2 className="my-2">{t("ai_bet_limit")}</h2>

        {betLimitRange && (
          <div className="space-y-6 w-full">
            {Object.entries(
              betLimitRange.reduce((acc, bet) => {
                const key = bet.id;
                if (!acc[key]) acc[key] = [];
                acc[key].push(bet);
                return acc;
              }, {} as Record<string, BetLimitRange[]>)
            )
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([gameName, gameBets]) => {
                const rangeGroups = Object.entries(
                  gameBets.reduce((acc, bet) => {
                    const key = `${bet.game_min_bet}-${bet.game_max_bet}`;
                    if (!acc[key]) acc[key] = [];
                    acc[key].push(bet);
                    return acc;
                  }, {} as Record<string, BetLimitRange[]>)
                ).sort(([a], [b]) => {
                  const aMin = Number(a.split("-")[0]);
                  const bMin = Number(b.split("-")[0]);
                  return aMin - bMin;
                });

                return (
                  <div key={gameName}>
                    <div className="text-lg">
                      {isEn ? gameBets[0].game_eng_name : gameBets[0].game_name}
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
                                    {isEn ? bet.bet_eng_name : bet.bet_name}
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
    </>
  );
};

export default AccountInformation;
