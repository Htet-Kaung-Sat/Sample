import {
  createNiuniuResult,
  createResult,
  finishGameSession,
  getGameInfos,
  updateGameRound,
} from "@/api/operator";
import { ChangeDialog } from "@/components/shared/ChangeDialog";
import { EditDialog } from "@/components/shared/EditDialog";
import { SettingMenu } from "@/components/shared/SettingMenu";
import { Button } from "@/components/ui/button";
import { TypographyH4 } from "@/components/ui/typographyH4";
import { useLoading } from "@/contexts/LoadingContext";
import { disconnectSocket, getSocket } from "@/lib/socket";
import { cn } from "@/lib/utils";
import { Desk, GameRound, UserNetAmount } from "@/types";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

type Seat = "banker" | "player1" | "player2" | "player3";

type Result = {
  banker: number;
  players: {
    seat: Seat;
    niu: number;
    win: boolean;
  }[];
};

/* ----------------------------- CARD UTILITIES ------------------------------ */
const getDealOrderByRank = (rank: number): Seat[] => {
  if ([1, 5, 9, 13].includes(rank))
    return ["player1", "player2", "player3", "banker"];
  if ([2, 6, 10].includes(rank))
    return ["player2", "player3", "banker", "player1"];
  if ([3, 7, 11].includes(rank))
    return ["player3", "banker", "player1", "player2"];
  return ["banker", "player1", "player2", "player3"];
};

const RANK_VALUE: Record<string, number> = {
  A: 1,
  J: 11,
  Q: 12,
  K: 13,
};

const SUIT_VALUE: Record<string, number> = {
  S: 4,
  H: 3,
  C: 2,
  D: 1,
};

const getCardRankValue = (card: string) => {
  const rank = card.slice(1);
  return RANK_VALUE[rank] ?? Number(rank);
};

const getCardSuitValue = (card: string) => {
  const suit = card[0];
  return SUIT_VALUE[suit];
};

const getMaxCard = (cards: string[]) => {
  return cards.reduce((max, card) => {
    const r1 = getCardRankValue(card);
    const r2 = getCardRankValue(max);

    if (r1 > r2) return card;
    if (r1 < r2) return max;

    return getCardSuitValue(card) > getCardSuitValue(max) ? card : max;
  });
};

const Index = () => {
  const navigate = useNavigate();
  const desk_id = localStorage.getItem("desk_id");
  const socket = getSocket();
  const isDealingRef = useRef(false);
  const isFinishedRef = useRef(false);
  const [timer, setTimer] = useState(0);
  const [addTime, setAddTime] = useState("");
  const [status, setStatus] = useState<
    "active" | "betting" | "dealing" | "finished"
  >("active");
  const [changeCard, setChangeCard] = useState(0);

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const { setIsLoading } = useLoading();

  const [desk, setDesk] = useState<Desk>();
  const [lastRound, setLastRound] = useState<GameRound>();
  const [sessionCount, setSessionCount] = useState<number>();
  const [progressTimer, setProgressTimer] = useState(0);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [changeDialogOpen, setChangeDialogOpen] = useState(false);
  const [shoeMode, setShoeMode] = useState(false);

  /* ---------------- CARD DISPLAY STATES ---------------- */
  const [cards, setCards] = useState<Record<Seat, string[]>>({
    banker: [],
    player1: [],
    player2: [],
    player3: [],
  });
  const [selectedSuit, setSelectedSuit] = useState<string | null>(null);
  const [firstCard, setFirstCard] = useState<string | null>(null);
  const [dealOrder, setDealOrder] = useState<Seat[]>([]);
  const [dealPointer, setDealPointer] = useState(0);
  const [roundResult, setRoundResult] = useState<Result | null>(null);
  const [scannedCard, setScannedCard] = useState<string[]>([]);

  /* ------------- CURRENT TIME ------------- */
  const [time, setTime] = useState(new Date());
  const dateStr = time.toISOString().split("T")[0];
  const timeStr = time.toLocaleTimeString("en-GB");

  const isAllCardsDealt =
    cards.banker.length === 5 &&
    cards.player1.length === 5 &&
    cards.player2.length === 5 &&
    cards.player3.length === 5;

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
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!desk || status !== "dealing") return;
    const handler = (payload: { cardCode: string }) => {
      const { cardCode } = payload;

      handleSelectCard(undefined, cardCode);
      setChangeCard((prev) => prev + 1);
    };

    socket.on(`desk:${desk.desk_no}:rawScan`, handler);
    return () => {
      socket.off(`desk:${desk.desk_no}:rawScan`);
    };
  }, [desk, status, changeCard, scannedCard, firstCard, cards]);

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

    setCards({
      banker: [],
      player1: [],
      player2: [],
      player3: [],
    });
    setFirstCard(null);
    setRoundResult(null);
    setScannedCard([]);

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
  };

  /* ======================= DEAL PROCESS ======================= */
  const handleSelectCard = (rankLabel?: string, scannerCard?: string) => {
    if (!scannerCard && !selectedSuit) return;

    const rankMap: Record<string, string> = {
      A: "1",
      J: "J",
      Q: "Q",
      K: "K",
    };

    let rankValue;
    let rank;
    let card;
    if (scannerCard) {
      rank = rankMap[scannerCard.slice(1)] ?? scannerCard.slice(1);
      rankValue = RANK_VALUE[scannerCard.slice(1)] ?? scannerCard.slice(1);
      card = scannerCard;
    } else {
      if (!rankLabel) return;
      rank = rankMap[rankLabel] ?? rankLabel;
      rankValue = RANK_VALUE[rankLabel] ?? rankLabel;
      card = `${selectedSuit}${rank}`;
    }

    if (scannedCard.includes(card)) {
      console.warn("Duplicate scan ignored:", card);
      return;
    }

    setScannedCard((prev) => [...prev, card]);

    if (!firstCard) {
      setFirstCard(card);
      setDealOrder(getDealOrderByRank(Number(rankValue)));

      const payload = {
        firstCard: card,
        cards: {
          banker: [],
          player1: [],
          player2: [],
          player3: [],
        },
      };

      socket.emit(`desk:${desk?.id}:dealCard`, payload);
      return;
    }

    if (dealPointer >= 20) return;

    const seat = dealOrder[dealPointer % 4];

    setCards((prev) => ({
      ...prev,
      [seat]: [...prev[seat], card],
    }));

    const nextCards = {
      ...cards,
      [seat]: [...cards[seat], card],
    };

    setDealPointer((p) => p + 1);

    socket.emit(`desk:${desk?.id}:dealCard`, {
      firstCard,
      cards: nextCards,
    });
  };

  const nextDealSeat =
    firstCard && dealPointer < 20 ? dealOrder[dealPointer % 4] : null;

  const nextCardIndex = Math.floor(dealPointer / 4);

  const handleDeleteLastCard = () => {
    if (dealPointer === 0) return;

    const prevPointer = dealPointer - 1;
    const seat = dealOrder[prevPointer % 4];

    setCards((prev) => {
      const newSeatCards = [...prev[seat]];
      newSeatCards.pop();

      return {
        ...prev,
        [seat]: newSeatCards,
      };
    });

    setScannedCard((prev) => {
      if (prev.length === 0) return prev;
      return prev.slice(0, -1);
    });

    setDealPointer(prevPointer);

    socket.emit(`desk:${desk?.id}:deleteLastCard`, { seat });
  };

  const niuPoint = (rank: string) => {
    if (["J", "Q", "K"].includes(rank)) return 10;
    if (rank === "1") return 1;
    return Number(rank);
  };

  const getRank = (card: string) => card.slice(1);

  /* -------------------------- CALCULATE RESULT -------------------------- */
  const calcNiu = (hand: string[]) => {
    const values = hand.map((c) => niuPoint(getRank(c)));

    for (let i = 0; i < 3; i++) {
      for (let j = i + 1; j < 4; j++) {
        for (let k = j + 1; k < 5; k++) {
          const sum3 = values[i] + values[j] + values[k];
          if (sum3 % 10 === 0) {
            const rest = values.reduce((a, b) => a + b, 0) - sum3;
            const niu = rest % 10;
            return niu === 0 ? 10 : niu;
          }
        }
      }
    }
    return 0;
  };

  const compareHands = (
    bankerCards: string[],
    playerCards: string[],
    bankerNiu: number,
    playerNiu: number
  ) => {
    if (playerNiu > bankerNiu) return "player";
    if (bankerNiu > playerNiu) return "banker";

    const bankerMax = getMaxCard(bankerCards);
    const playerMax = getMaxCard(playerCards);

    const rDiff = getCardRankValue(playerMax) - getCardRankValue(bankerMax);
    if (rDiff !== 0) return rDiff > 0 ? "player" : "banker";

    return getCardSuitValue(playerMax) > getCardSuitValue(bankerMax)
      ? "player"
      : "banker";
  };

  const finishNiuNiuRound = async () => {
    if (isFinishedRef.current) return;
    isFinishedRef.current = true;

    if (!lastRound || !desk) return;

    const bankerNiu = calcNiu(cards.banker);

    const resultKeys: string[] = [];

    (["player1", "player2", "player3"] as Seat[]).forEach((seat, idx) => {
      const playerCards = cards[seat];
      const playerNiu = calcNiu(playerCards);

      const winner = compareHands(
        cards.banker,
        playerCards,
        bankerNiu,
        playerNiu
      );

      if (winner === "banker") {
        resultKeys.push(`banker${idx + 1}Even`);
        resultKeys.push(`banker${idx + 1}Double`);
      } else {
        resultKeys.push(`${seat}Even`);
        resultKeys.push(`${seat}Double`);
      }
    });

    const resultString = resultKeys.join("|");

    setRoundResult({
      banker: bankerNiu,
      players: (["player1", "player2", "player3"] as Seat[]).map((seat) => ({
        seat,
        niu: calcNiu(cards[seat]),
        win:
          compareHands(
            cards.banker,
            cards[seat],
            bankerNiu,
            calcNiu(cards[seat])
          ) === "player",
      })),
    });

    setShoeMode(false);
    setDealOrder([]);
    setDealPointer(0);
    setSelectedSuit(null);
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

    try {
      const data = await createResult({
        round_id: lastRound.id,
        game_id: desk.game_id,
        baccarat_type: null,
        result: resultString,
      });

      await createNiuniuResult({
        round_id: lastRound.id,
        banker_cards: cards.banker,
        banker_niu_value: bankerNiu,
        banker_multiplier: 1,
        players: (["player1", "player2", "player3"] as const).map((seat) => {
          const playerCards = cards[seat];
          const playerNiu = calcNiu(playerCards);

          const win =
            compareHands(cards.banker, playerCards, bankerNiu, playerNiu) ===
            "player";

          return {
            position: seat,
            cards: playerCards,
            niu_value: playerNiu,
            result: win ? "win" : "lose",
            multiplier: 1,
          };
        }),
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
      console.error("Create Niuniu result error:", err);
      toast.error("Result save failed");
    }
  };

  const formatNiuText = (niu: number) => {
    if (niu === 10) return "牛牛";
    if (niu === 0) return "无牛";
    return `牛 ${niu}`;
  };

  const confirmEdit = async () => {
    setEditDialogOpen(false);
    setShoeMode(true);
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
          <div className="relative bg-[#0b3d0b] h-[980px] flex flex-col pt-16 px-20 gap-4">
            <div className="grid grid-cols-5 gap-4">
              <div className="flex gap-2">
                <img
                  src={
                    firstCard
                      ? `/images/cards/${firstCard}.jpg`
                      : "/images/cards/arrow.jpg"
                  }
                  className="w-28 h-40 rounded-lg border border-black"
                />
              </div>
              <div className="col-span-4">
                {(["banker", "player1", "player2", "player3"] as Seat[]).map(
                  (seat) => (
                    <div
                      key={seat}
                      className="flex items-center justify-between w-full"
                    >
                      <div className="text-5xl text-white font-bold">
                        {seat === "banker"
                          ? "庄"
                          : `闲${seat.replace("player", "")}`}
                      </div>

                      <div className="text-6xl text-white font-bold">
                        {roundResult && (
                          <div className="text-3xl text-black font-bold">
                            {seat === "banker"
                              ? formatNiuText(roundResult.banker)
                              : (() => {
                                  const player = roundResult.players.find(
                                    (p) => p.seat === seat
                                  );

                                  if (!player) return null;

                                  return (
                                    <>
                                      {player.win && "赢 "}
                                      {formatNiuText(player.niu)}
                                    </>
                                  );
                                })()}
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2 mt-2">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <img
                            key={i}
                            src={
                              cards[seat][i]
                                ? `/images/cards/${cards[seat][i]}.jpg`
                                : nextDealSeat === seat &&
                                    i === nextCardIndex &&
                                    status === "dealing"
                                  ? "/images/cards/arrow.jpg"
                                  : "/images/cards/back.jpg"
                            }
                            className="w-28 h-40 rounded-lg border border-black"
                          />
                        ))}
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>

            {shoeMode ? (
              <ShoePanel
                selectedSuit={selectedSuit}
                status={status}
                onSuit={setSelectedSuit}
                onRank={handleSelectCard}
                onDelete={handleDeleteLastCard}
                canFinish={isAllCardsDealt}
                onFinish={finishNiuNiuRound}
              />
            ) : status === "dealing" ? (
              <div className="flex items-center justify-end w-full gap-2">
                <Button
                  variant="info"
                  className="text-3xl py-6"
                  onClick={handleDeleteLastCard}
                >
                  清除一张
                </Button>

                <Button
                  variant="info"
                  onClick={() => setEditDialogOpen(true)}
                  className="text-3xl py-6"
                >
                  修改
                </Button>

                <Button
                  variant="info"
                  hidden={!isAllCardsDealt}
                  onClick={() => finishNiuNiuRound()}
                  className="text-2xl px-6 py-7"
                >
                  派彩
                </Button>
              </div>
            ) : null}
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="bg-yellow-100 p-1 flex flex-col h-full gap-15">
          <div className="flex">
            <div className="text-5xl font-bold">
              {dateStr} {timeStr}
            </div>
          </div>
          <div className="w-full p-4 mt-auto">
            <div className="w-full flex flex-col items-center py-3">
              <div className="text-[250px] leading-none font-bold text-black">
                {timer}
              </div>

              <input
                type="number"
                placeholder="点此回车"
                value={addTime}
                onChange={(e) => setAddTime(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && addTime) {
                    setTimer((prev) => prev + Number(addTime));
                    setAddTime("");
                  }
                }}
                className="mt-4 w-40 text-3xl px-3 py-1 border-2 border-gray-700 rounded bg-white"
              />
            </div>

            <div className="flex flex-col gap-10 mt-10">
              <Button
                onClick={startBetting}
                disabled={status === "dealing" || status === "finished"}
                variant="default"
                className="w-full text-white text-4xl py-12"
              >
                {status === "betting" && `停止下注 (${timer})`}
                {status === "dealing" && "停止下注"}
                {status === "active" && "开始下注"}
                {status === "finished" && `牌局结算中 (${progressTimer})`}
              </Button>

              <div className="flex gap-2">
                <Button
                  onClick={() => setChangeDialogOpen(true)}
                  disabled={!(status === "active" || status === "finished")}
                  variant="default"
                  className="flex-1 text-white text-3xl py-12"
                >
                  换靴
                </Button>

                <Button
                  disabled={status !== "dealing"}
                  variant="default"
                  className="flex-1 text-white text-3xl py-12"
                >
                  本局无效
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <EditDialog
        open={editDialogOpen}
        onConfirm={confirmEdit}
        onCancel={() => setEditDialogOpen(false)}
      />

      <ChangeDialog
        open={changeDialogOpen}
        onConfirm={confirmChange}
        onCancel={() => setChangeDialogOpen(false)}
      />
    </>
  );
};

export default Index;

const ShoePanel = ({
  selectedSuit,
  status,
  onSuit,
  onRank,
  onDelete,
  canFinish,
  onFinish,
}: {
  selectedSuit: string | null;
  status: "active" | "betting" | "dealing" | "finished";
  onSuit: (s: string) => void;
  onRank: (r: string) => void;
  onDelete: () => void;
  canFinish: boolean;
  onFinish: () => void;
}) => {
  const suits = [
    { key: "S", label: "♠", color: "text-black" },
    { key: "H", label: "♥", color: "text-red-600" },
    { key: "C", label: "♣", color: "text-black" },
    { key: "D", label: "♦", color: "text-red-600" },
  ];
  const ranks = [
    "A",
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

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center">
        <div className="flex gap-4 justify-center flex-1">
          {suits.map((s) => {
            const isSelected = selectedSuit === s.key;

            return (
              <Button
                key={s.key}
                variant={isSelected ? "ghost" : "success"}
                className={cn(
                  "text-5xl px-6 py-7",
                  s.color,
                  isSelected && "ring-4 ring-white"
                )}
                onClick={() => onSuit(s.key)}
              >
                {s.label}
              </Button>
            );
          })}
        </div>

        <Button
          variant="info"
          className="text-2xl px-6 py-7 ml-auto"
          disabled={status !== "dealing"}
          onClick={onDelete}
        >
          清除一张
        </Button>
      </div>

      {/* Ranks */}
      <div className="grid grid-cols-14 gap-2">
        {ranks.map((r) => (
          <Button
            variant="success"
            key={r}
            className="text-4xl py-7 text-black"
            onClick={() => onRank(r)}
          >
            {r}
          </Button>
        ))}
        <Button
          variant="info"
          disabled={!canFinish}
          onClick={onFinish}
          className="text-2xl px-6 py-7"
        >
          派彩
        </Button>
      </div>
    </div>
  );
};
