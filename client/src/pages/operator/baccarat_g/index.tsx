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

type PlayerCardPayload = {
  p1?: string | null;
  p2?: string | null;
  p3?: string | null;
};

type BankerCardPayload = {
  b1?: string | null;
  b2?: string | null;
  b3?: string | null;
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
  const [playerCards, setPlayerCards] = useState<string[]>(["back", "back"]);
  const [bankerCards, setBankerCards] = useState<string[]>(["back", "back"]);

  const [playerDraw, setPlayerDraw] = useState<string | null>(null);
  const [bankerDraw, setBankerDraw] = useState<string | null>(null);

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

  const confirmChange = async () => {
    if (!desk?.id) return;

    setChangeDialogOpen(false);

    try {
      setIsLoading(true);

      const res = await finishGameSession(desk.id);

      if (res.success) {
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

    // reset cards
    setPlayerCards(["back", "back"]);
    setBankerCards(["back", "back"]);
    setPlayerDraw(null);
    setBankerDraw(null);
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
    if (isDealingRef.current) return;
    isDealingRef.current = true;

    if (intervalRef.current) clearInterval(intervalRef.current);

    setStatus("dealing");
    updateGameRoundStatus("dealing");
    socket.emit(`desk:${desk?.id}:status`, "dealing");
    setTimer(0);

    dealCardsProcess();
  };

  /* ======================= DEAL + DRAW PROCESS ======================= */

  const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

  const drawRandomCard = (deck: string[]) => {
    const index = Math.floor(Math.random() * deck.length);
    const card = deck[index];
    deck.splice(index, 1);
    return card;
  };

  const baccaratPoint = (rank: string) => {
    if (["10", "J", "Q", "K"].includes(rank)) return 0;
    return Number(rank);
  };
  const getRank = (card: string) => {
    return card.slice(1);
  };

  const sendCardToUsers = (
    player: PlayerCardPayload,
    banker: BankerCardPayload
  ) => {
    socket.emit(`desk:${desk?.id}:dealCard`, {
      cards: {
        player: {
          p1: player.p1 ?? null,
          p2: player.p2 ?? null,
          p3: player.p3 ?? null,
        },
        banker: {
          b1: banker.b1 ?? null,
          b2: banker.b2 ?? null,
          b3: banker.b3 ?? null,
        },
      },
    });
  };

  const dealCardsProcess = async () => {
    const deck: string[] = [];
    const playerCardState: PlayerCardPayload = {};
    const bankerCardState: BankerCardPayload = {};
    suits.forEach((s) => ranks.forEach((r) => deck.push(`${s}${r}`)));

    /* ---- 1st card → PLAYER ---- */
    const p1 = drawRandomCard(deck);
    await delay(3000);
    setPlayerCards(["back", p1]);

    playerCardState.p1 = p1;
    sendCardToUsers(playerCardState, bankerCardState);

    /* ---- 2nd card → PLAYER ---- */
    const p2 = drawRandomCard(deck);
    await delay(3000);
    setPlayerCards([p2, p1]);

    playerCardState.p2 = p2;
    sendCardToUsers(playerCardState, bankerCardState);

    /* ---- 3rd card → BANKER ---- */
    const b1 = drawRandomCard(deck);
    await delay(3000);
    setBankerCards(["back", b1]);

    bankerCardState.b1 = b1;
    sendCardToUsers(playerCardState, bankerCardState);

    /* ---- 4th card → BANKER ---- */
    const b2 = drawRandomCard(deck);
    await delay(3000);
    setBankerCards([b2, b1]);

    bankerCardState.b2 = b2;
    sendCardToUsers(playerCardState, bankerCardState);

    /* ---------------- CALCULATE TOTALS ---------------- */
    let pTotal = (baccaratPoint(getRank(p1)) + baccaratPoint(getRank(p2))) % 10;
    let bTotal = (baccaratPoint(getRank(b1)) + baccaratPoint(getRank(b2))) % 10;

    /* ------------ NATURAL RULE: If 8 or 9 → STOP ------------ */
    if (pTotal >= 8 || bTotal >= 8) {
      // No drawing for anyone
      finishRound([p1, p2], [b1, b2], pTotal, bTotal);
      return;
    }

    /* ---------------- DRAW LOGIC ---------------- */
    let p3: string | null = null;
    let b3: string | null = null;

    /* -------- PLAYER DRAW RULE -------- */
    if (pTotal <= 5) {
      p3 = drawRandomCard(deck);
      await delay(3000);
      setPlayerDraw(p3);

      playerCardState.p3 = p3;
      sendCardToUsers(playerCardState, bankerCardState);

      pTotal = (pTotal + baccaratPoint(getRank(p3))) % 10;
    }

    /* -------- BANKER DRAW RULE -------- */
    /* If player does NOT draw */
    if (!p3) {
      if (bTotal <= 5) {
        b3 = drawRandomCard(deck);
        await delay(3000);
        setBankerDraw(b3);

        bankerCardState.b3 = b3;
        sendCardToUsers(playerCardState, bankerCardState);

        bTotal = (bTotal + baccaratPoint(getRank(b3))) % 10;
      }
    } else {
      /* BANKER draws depending on PLAYER 3rd card */
      const p3Val = baccaratPoint(getRank(p3));

      if (
        bTotal <= 2 ||
        (bTotal === 3 && p3Val !== 8) ||
        (bTotal === 4 && p3Val >= 2 && p3Val <= 7) ||
        (bTotal === 5 && p3Val >= 4 && p3Val <= 7) ||
        (bTotal === 6 && p3Val >= 6 && p3Val <= 7)
      ) {
        b3 = drawRandomCard(deck);
        await delay(3000);
        setBankerDraw(b3);

        bankerCardState.b3 = b3;
        sendCardToUsers(playerCardState, bankerCardState);

        bTotal = (bTotal + baccaratPoint(getRank(b3))) % 10;
      }
    }

    /* ---------------- END ROUND ---------------- */
    finishRound(
      [p1, p2, p3].filter(Boolean) as string[],
      [b1, b2, b3].filter(Boolean) as string[],
      pTotal,
      bTotal
    );
  };

  /* -------------------------- CALCULATE RESULT -------------------------- */

  const finishRound = async (
    pCards: string[],
    bCards: string[],
    pTotal: number,
    bTotal: number
  ) => {
    if (isFinishedRef.current) return;
    isFinishedRef.current = true;

    /* ------------ FINAL RESULT (P / B / T) ------------ */
    let finalResult = "";
    if (pTotal > bTotal) finalResult = "player";
    else if (bTotal > pTotal) finalResult = "banker";
    else finalResult = "tie";

    /* ------------ PAIRS ------------ */
    const playerPair = getRank(pCards[0]) === getRank(pCards[1]);
    const bankerPair = getRank(bCards[0]) === getRank(bCards[1]);

    /* ------------ ANY PAIR ------------ */
    const anyPair = playerPair || bankerPair;

    /* ------------ PERFECT PAIR (exact same rank + same suit) ------------ */
    const perfectPair = pCards[0] === pCards[1] || bCards[0] === bCards[1];

    /* ------------ BIG / SMALL ------------ */
    // Total cards on table
    const cardCount = pCards.length + bCards.length;

    let bigOrSmall = "";
    if (cardCount === 4) bigOrSmall = "small";
    else if (cardCount === 5 || cardCount === 6) bigOrSmall = "big";

    /* ------------ BUILD RESULT KEYS FOR API ------------ */
    const resultKeys: string[] = [];

    resultKeys.push(finalResult);
    if (playerPair) resultKeys.push("playerPair");
    if (bankerPair) resultKeys.push("bankerPair");
    if (anyPair) resultKeys.push("anyPair");
    if (perfectPair) resultKeys.push("perfectPair");
    if (bigOrSmall) resultKeys.push(bigOrSmall);

    const resultString = resultKeys.join("|");
    setRoundResult({ key: resultString });
    setStatus("finished");
    setProgressTimer(5);

    const interval = setInterval(() => {
      setProgressTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setStatus("active");
          isDealingRef.current = false;
          isFinishedRef.current = false;
          socket.emit(`desk:${desk?.id}:status`, "active");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    /* ------------ CREATE RESULT ------------ */
    try {
      if (!lastRound || !desk || !desk.game) return;
      const data = await createResult({
        round_id: lastRound.id,
        result: resultString,
        game_id: desk.game_id,
        baccarat_type: "G",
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
      console.error("Create result error:", err);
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

          {/* CARD TABLE */}
          <div className="relative bg-[#0b3d0b] h-[900px] flex flex-col justify-start pt-16">
            <div className="flex items-center justify-center gap-20">
              {/* BANKER */}
              <div className="flex gap-6">
                <div className="w-32 h-32 border-[8px] border-red-600 text-red-600 rounded-full flex justify-center items-center text-[80px] font-bold">
                  庄
                </div>

                <div className="flex flex-col gap-4">
                  <div className="flex gap-6">
                    {bankerCards.map((c, i) => (
                      <img
                        key={i}
                        src={
                          c === "back"
                            ? "/images/cards/back.jpg"
                            : `/images/cards/${c}.jpg`
                        }
                        className="w-40 h-56 rounded-lg border border-black"
                      />
                    ))}
                  </div>

                  <div className="flex justify-center h-56">
                    {bankerDraw && (
                      <img
                        src={`/images/cards/${bankerDraw}.jpg`}
                        className="w-40 h-56 rounded-lg border border-black"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* PLAYER */}
              <div className="flex gap-6">
                <div className="flex flex-col gap-4">
                  <div className="flex gap-6">
                    {playerCards.map((c, i) => (
                      <img
                        key={i}
                        src={
                          c === "back"
                            ? "/images/cards/back.jpg"
                            : `/images/cards/${c}.jpg`
                        }
                        className="w-40 h-56 rounded-lg border border-black"
                      />
                    ))}
                  </div>

                  <div className="flex justify-center h-56">
                    {playerDraw && (
                      <img
                        src={`/images/cards/${playerDraw}.jpg`}
                        className="w-40 h-56 rounded-lg border border-black"
                      />
                    )}
                  </div>
                </div>

                <div className="w-32 h-32 border-[8px] border-blue-600 text-blue-600 rounded-full flex justify-center items-center text-[80px] font-bold">
                  闲
                </div>
              </div>

              {status === "finished" &&
                roundResult &&
                (() => {
                  const {
                    displayName,
                    isBankerPair,
                    isPlayerPair,
                    operatorClass,
                  } = formatResultDisplay(roundResult);

                  return (
                    <div
                      className={cn(
                        "absolute flex justify-center items-center w-86 h-86 border-[12px] rounded-full text-[220px] font-bold bottom-20",
                        operatorClass
                      )}
                    >
                      {isBankerPair && (
                        <div
                          className="absolute w-10 h-10 bg-red-600 rounded-full"
                          style={{ top: "45px", left: "1px" }}
                        />
                      )}

                      {isPlayerPair && (
                        <div
                          className="absolute w-10 h-10 bg-blue-600 rounded-full"
                          style={{ bottom: "45px", right: "1px" }}
                        />
                      )}

                      <span>{displayName}</span>
                    </div>
                  );
                })()}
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

                    const {
                      displayName,
                      isBankerPair,
                      isPlayerPair,
                      operatorClass,
                    } = formatResultDisplay(result);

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
                          {isBankerPair && (
                            <div
                              className="absolute w-2 h-2 bg-red-600 rounded-full"
                              style={{ top: "1px", left: "1px" }}
                            />
                          )}

                          {isPlayerPair && (
                            <div
                              className="absolute w-2 h-2 bg-blue-600 rounded-full"
                              style={{ bottom: "1px", right: "1px" }}
                            />
                          )}

                          <span>{displayName}</span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
          {/* Bottom Section – Updated UI */}
          <div className="w-full mt-2 p-4">
            {/* Big Timer Display */}
            <div className="w-full flex flex-col items-center py-3">
              <div className="text-[320px] leading-none font-bold text-black">
                {timer}
              </div>

              {/* Input to change timer */}
              <input
                type="number"
                onChange={(e) => setTimer(Number(e.target.value))}
                className="mt-4 w-40 text-3xl px-3 py-1 border-2 border-gray-700 rounded bg-white"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-3 mt-4">
              {/* Main Betting Button */}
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

              {/* Change Shoe Button */}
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
