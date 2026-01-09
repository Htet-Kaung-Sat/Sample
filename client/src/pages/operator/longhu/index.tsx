import {
  createResult,
  finishGameSession,
  getGameInfos,
  updateGameRound,
} from "@/api/operator";
import { formatResultDisplay } from "@/utils/FormatResultDisplay";
import { Button } from "@/components/ui/button";
import { TypographyH4 } from "@/components/ui/typographyH4";
import { useLoading } from "@/contexts/LoadingContext";
import { disconnectSocket, getSocket } from "@/lib/socket";
import { cn } from "@/lib/utils";
import { Desk, GameRound, Result, UserNetAmount } from "@/types";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { SettingMenu } from "@/components/shared/SettingMenu";
import { ChangeDialog } from "@/components/shared/ChangeDialog";

type DealCardPayload = {
  target: "dragon" | "tiger";
  card: string;
};

/* ----------------------------- CARD UTILITIES ------------------------------ */
const suits = ["S", "H", "C", "D"];
const ranks = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "J",
  "Q",
  "K",
];

const Index = () => {
  const navigate = useNavigate();
  const desk_id = localStorage.getItem("desk_id");
  const socket = getSocket();
  const isDealingRef = useRef(false);
  const isFinishedRef = useRef(false);
  const [timer, setTimer] = useState(0);
  const [status, setStatus] = useState<
    "active" | "betting" | "dealing" | "finished"
  >("active");

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const { setIsLoading } = useLoading();

  const [desk, setDesk] = useState<Desk>();
  const [lastRound, setLastRound] = useState<GameRound>();
  const [gameResults, setGameResults] = useState<Result[]>([]);
  const [sessionCount, setSessionCount] = useState<number>();
  const [progressTimer, setProgressTimer] = useState(0);
  const [changeDialogOpen, setChangeDialogOpen] = useState(false);

  /* ---------------- CARD DISPLAY STATES ---------------- */
  const [dragonCard, setDragonCard] = useState<string | null>(null);
  const [tigerCard, setTigerCard] = useState<string | null>(null);

  const [roundResult, setRoundResult] = useState<Result | null>(null);

  /* ------------- CURRENT TIME ------------- */
  const [time, setTime] = useState(new Date());
  const dateStr = time.toISOString().split("T")[0];
  const timeStr = time.toLocaleTimeString("en-GB");

  useEffect(() => {
    return () => {
      disconnectSocket();
    };
  }, []);

  useEffect(() => {
    if (!desk_id) navigate("/operator/login");
  }, []);

  useEffect(() => {
    fetchGameInfos();
  }, []);

  const fetchGameInfos = async () => {
    if (!desk_id) return;
    try {
      setIsLoading(true);
      const result = await getGameInfos(Number(desk_id));
      setDesk(result.data.desk);
      setSessionCount(result.data.sessionCount);
      setLastRound(result.data.lastRound);
      setGameResults(result.data.results);
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  const updateGameRoundStatus = async (status: string) => {
    if (!lastRound) return;
    try {
      await updateGameRound(lastRound.id, { status });
    } catch (err) {
      console.error("Failed to update game round:", err);
    }
  };

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!desk || status !== "dealing" || desk?.desk_no !== 11) return;

    socket.on(`desk:${desk.desk_no}:rawScan`, (payload) => {
      const { cardCode, position } = payload;

      if (position === 1 && !dragonCard) {
        setDragonCard(cardCode);
        sendCardToUsers({
          target: "dragon",
          card: cardCode,
        });
      } else if (position === 2 && !tigerCard) {
        setTigerCard(cardCode);
        sendCardToUsers({
          target: "tiger",
          card: cardCode,
        });
      }
    });

    if (dragonCard && tigerCard) {
      finishRound(dragonCard, tigerCard);
    }
    return () => {
      socket.off(`desk:${desk.desk_no}:rawScan`);
    };
  }, [desk, status, dragonCard, tigerCard]);

  const confirmChange = async () => {
    if (!desk?.id) return;

    setChangeDialogOpen(false);

    try {
      setIsLoading(true);

      const res = await finishGameSession(desk.id);

      if (res.success) {
        setDragonCard(null);
        setTigerCard(null);
        setRoundResult(null);

        socket.emit(`desk:${desk.id}:finish-session`);
        socket.emit(`desk:${desk.id}:status`, "active");

        fetchGameInfos();
      } else {
        toast.error(res.message || "换靴失败");
      }
    } catch (err) {
      console.error("Finish session error:", err);
      toast.error("换靴失败");
    } finally {
      setIsLoading(false);
    }
  };

  /* ------------------------- START BETTING -------------------------- */
  const startBetting = () => {
    if (timer > 0) {
      stopBetting();
      return;
    }

    setStatus("betting");
    updateGameRoundStatus("betting");
    socket.emit(`desk:${desk?.id}:status`, "betting");

    setDragonCard(null);
    setTigerCard(null);
    setRoundResult(null);
    setTimer(30);
    socket.emit(`desk:${desk?.id}:startTimer`, 30);

    intervalRef.current = setInterval(() => {
      setTimer((prev) => {
        const t = prev - 1;
        socket.emit(`desk:${desk?.id}:startTimer`, t <= 0 ? 0 : t);

        if (t <= 0) {
          stopBetting();
          return 0;
        }
        return t;
      });
    }, 1000);
  };

  const stopBetting = () => {
    if (isDealingRef.current || !desk) return;
    isDealingRef.current = true;

    if (intervalRef.current) clearInterval(intervalRef.current);

    setStatus("dealing");
    updateGameRoundStatus("dealing");
    socket.emit(`desk:${desk?.id}:status`, "dealing");
    setTimer(0);
    if (desk.desk_no !== 11) {
      dealCardsProcess();
    }
  };

  /* ======================= DEAL + DRAW PROCESS ======================= */

  const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

  const getRank = (card: string) => card.slice(1);

  const rankValue = (rank: string) => {
    if (rank === "A") return 1;
    if (rank === "J") return 11;
    if (rank === "Q") return 12;
    if (rank === "K") return 13;
    return Number(rank);
  };

  const sendCardToUsers = (payload: DealCardPayload) => {
    socket.emit(`desk:${desk?.id}:dealCard`, payload);
  };

  const dealCardsProcess = async () => {
    const deck: string[] = [];
    suits.forEach((s) => ranks.forEach((r) => deck.push(`${s}${r}`)));

    const drawRandomCard = () => {
      const index = Math.floor(Math.random() * deck.length);
      return deck.splice(index, 1)[0];
    };

    const dragon = drawRandomCard();
    await delay(3000);
    setDragonCard(dragon);
    sendCardToUsers({
      target: "dragon",
      card: dragon,
    });

    const tiger = drawRandomCard();
    await delay(3000);
    setTigerCard(tiger);
    sendCardToUsers({
      target: "tiger",
      card: tiger,
    });

    finishRound(dragon, tiger);
  };

  /* -------------------------- CALCULATE RESULT -------------------------- */

  const finishRound = async (dragon: string, tiger: string) => {
    if (isFinishedRef.current) return;
    isFinishedRef.current = true;

    if (!lastRound || !desk) return;

    const dRank = rankValue(getRank(dragon));
    const tRank = rankValue(getRank(tiger));

    const resultParts: string[] = [];

    if (dRank > tRank) {
      resultParts.push("dragon");
    } else if (tRank > dRank) {
      resultParts.push("tiger");
    } else {
      resultParts.push("tie");
    }

    resultParts.push(dRank % 2 === 1 ? "dragonSingle" : "dragonDouble");

    resultParts.push(tRank % 2 === 1 ? "tigerSingle" : "tigerDouble");

    const resultString = resultParts.join("|");

    const mainResult =
      dRank > tRank ? "dragon" : tRank > dRank ? "tiger" : "tie";

    setRoundResult({ key: mainResult });
    setStatus("finished");
    setProgressTimer(5);

    const interval = setInterval(() => {
      setProgressTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setStatus("active");
          isDealingRef.current = false;
          isFinishedRef.current = false;
          socket.emit(`desk:${desk.id}:status`, "active");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    /* ------------ CREATE RESULT ------------ */
    try {
      const data = await createResult({
        round_id: lastRound.id,
        game_id: desk.game_id,
        baccarat_type: null,
        result: resultString,
      });

      if (data.success) {
        socket.emit(`desk:${desk?.id}:status`, "finished");
        socket.emit(`desk:${desk?.id}:result`, resultString);

        if (data?.data?.userNetAmounts?.length) {
          (data.data.userNetAmounts as UserNetAmount[]).forEach(
            (userNet: UserNetAmount) => {
              socket.emit(
                `desk:${desk?.id}:user:${userNet.user_id}:net-amount`,
                {
                  net_amount: userNet.net_amount,
                }
              );
            }
          );
        }

        fetchGameInfos();
      }
    } catch (err) {
      console.error(err);
      toast.error("Result save failed");
    }
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <>
      <header className="w-full bg-black text-white flex justify-between items-center px-6 py-3 text-2xl font-bold">
        <div className="flex gap-4">
          <TypographyH4>台号</TypographyH4>
          <span className="text-blue-300">
            {desk?.desk_no} {desk?.name} 百家Status:{" "}
            {status === "active"
              ? 4
              : status === "betting"
                ? 0
                : status === "dealing"
                  ? 1
                  : status === "finished"
                    ? 4
                    : "-"}
          </span>
        </div>
        <div className="flex gap-10">
          <div className="flex gap-5">
            <span>操作员</span>
            <span className="text-blue-300">{desk?.name}</span>
          </div>
          <div className="flex gap-5">
            <span>靴号</span>
            <span className="text-blue-300">{sessionCount}</span>
          </div>
          <div className="flex gap-5">
            <span>局数</span>
            <span className="text-blue-300">{lastRound?.round_no}</span>
          </div>
          <div className="flex gap-5">
            <SettingMenu />
          </div>
        </div>
      </header>

      <div className="grid grid-cols-4">
        {/* LEFT SIDE */}
        <div className="col-span-3">
          <div className="bg-[#0b3d0b] text-black flex justify-between items-center p-4">
            <div className="text-8xl font-bold bg-blue-600 text-yellow-300 px-6 py-2 rounded-lg">
              {desk?.name}
            </div>
            <div className="text-8xl font-bold">
              {dateStr} {timeStr}
            </div>
          </div>

          <div className="relative bg-[#0b3d0b] h-[900px] flex flex-col justify-start pt-16">
            <div className="relative flex items-center justify-between px-32">
              <div className="flex gap-6 items-center">
                <div className="w-32 h-32 border-[8px] border-red-600 text-red-600 rounded-full flex justify-center items-center text-[80px] font-bold">
                  龙
                </div>

                <div className="flex gap-6">
                  {dragonCard ? (
                    <img
                      src={`/images/cards/${dragonCard}.jpg`}
                      className="w-40 h-56 rounded-lg border border-black"
                    />
                  ) : (
                    <img
                      src={`/images/cards/back.jpg`}
                      className="w-40 h-56 rounded-lg border border-black"
                    />
                  )}
                </div>
              </div>

              <div className="flex gap-6 items-center">
                <div className="flex gap-6">
                  {tigerCard ? (
                    <img
                      src={`/images/cards/${tigerCard}.jpg`}
                      className="w-40 h-56 rounded-lg border border-black"
                    />
                  ) : (
                    <img
                      src={`/images/cards/back.jpg`}
                      className="w-40 h-56 rounded-lg border border-black"
                    />
                  )}
                </div>

                <div className="w-32 h-32 border-[8px] border-blue-600 text-blue-600 rounded-full flex justify-center items-center text-[80px] font-bold">
                  虎
                </div>
              </div>

              {status === "finished" && roundResult && (
                <div
                  className={cn(
                    "absolute left-1/2 -translate-x-1/2 flex justify-center",
                    "items-center w-72 h-72 border-[12px] rounded-full text-[140px] font-bold",
                    formatResultDisplay(roundResult).operatorClass
                  )}
                >
                  <span>{formatResultDisplay(roundResult).displayName}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="bg-yellow-100 p-1">
          <div className="flex py-3">
            <div className="overflow-x-auto bg-white">
              <div className="grid grid-rows-6 grid-cols-[repeat(15,42px)]">
                {Array.from({ length: 6 }).map((_, rowIndex) =>
                  Array.from({ length: 15 }).map((_, colIndex) => {
                    const index = colIndex * 6 + rowIndex;
                    const result = gameResults[index];

                    if (!result) {
                      return (
                        <div
                          key={`${rowIndex}-${colIndex}`}
                          className="border border-gray-300 w-[42px] h-[42px]"
                        />
                      );
                    }

                    const { displayName, operatorClass } =
                      formatResultDisplay(result);

                    return (
                      <div
                        key={`${rowIndex}-${colIndex}`}
                        className="border border-gray-300 w-[42px] h-[42px] flex justify-center items-center"
                      >
                        <div
                          className={cn(
                            "relative flex justify-center items-center w-[38px] h-[38px] border-2 rounded-full text-2xl font-bold",
                            operatorClass
                          )}
                        >
                          <span>{displayName}</span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
          <div className="w-full mt-2 p-4">
            <div className="w-full flex flex-col items-center py-3">
              <div className="text-[320px] leading-none font-bold text-black">
                {timer}
              </div>

              <input
                type="number"
                onChange={(e) => setTimer(Number(e.target.value))}
                className="mt-4 w-40 text-3xl px-3 py-1 border-2 border-gray-700 rounded bg-white"
              />
            </div>

            <div className="flex flex-col gap-3 mt-4">
              <Button
                onClick={startBetting}
                disabled={status === "dealing" || status === "finished"}
                className="w-full bg-black text-white text-5xl py-14"
              >
                {status === "betting" && `停止下注 (${timer})`}
                {status === "dealing" && "停止下注"}
                {status === "active" && "开始下注"}
                {status === "finished" && `牌局结算中 (${progressTimer})`}
              </Button>

              <Button
                onClick={() => setChangeDialogOpen(true)}
                disabled={!(status === "active" || status === "finished")}
                className="w-full bg-black text-white text-5xl py-14"
              >
                换靴
              </Button>
            </div>
          </div>
        </div>

        <ChangeDialog
          open={changeDialogOpen}
          onConfirm={confirmChange}
          onCancel={() => setChangeDialogOpen(false)}
        />
      </div>
    </>
  );
};

export default Index;
