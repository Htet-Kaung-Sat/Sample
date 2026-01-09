import { Desk } from "@/types";
import { getSocket } from "@/lib/socket";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface GamePlayerProps {
  desk: Desk;
}

type Seat = "banker" | "player1" | "player2" | "player3";

const CardBoard: React.FC<GamePlayerProps> = ({ desk }) => {
  const socket = getSocket();
  const [firstCard, setFirstCard] = useState<string | null>(null);
  const [cards, setCards] = useState<Record<Seat, string[]>>({
    banker: [],
    player1: [],
    player2: [],
    player3: [],
  });
  const [gameResult, setGameResult] = useState<string>("");
  const [changeResult, setChangeResult] = useState(0);
  const [resultMap, setResultMap] = useState<Record<Seat, string>>({
    banker: "",
    player1: "",
    player2: "",
    player3: "",
  });

  useEffect(() => {
    const seats: Seat[] = ["banker", "player1", "player2", "player3"];

    setResultMap((prev) => {
      const next = { ...prev };

      seats.forEach((seat) => {
        if (next[seat]) return;

        if (cards[seat].length === 5) {
          const niu = calcNiu(cards[seat]);
          next[seat] = formatNiu(niu);
        }
      });

      return next;
    });
  }, [cards]);

  useEffect(() => {
    if (!desk) return;

    const event = `desk:${desk.id}:deleteLastCard`;

    socket.on(event, ({ seat }: { seat: Seat }) => {
      setCards((prev) => {
        const next = { ...prev };
        if (next[seat]?.length) {
          next[seat] = next[seat].slice(0, -1);
        }
        return next;
      });

      setResultMap((prev) => ({
        ...prev,
        [seat]: "",
      }));
    });

    return () => {
      socket.off(event);
    };
  }, [desk]);

  useEffect(() => {
    if (!desk) return;

    const event = `desk:${desk.id}:dealCard`;

    socket.on(event, (payload) => {
      setFirstCard(payload.firstCard);
      setCards(payload.cards);
    });

    return () => {
      socket.off(event);
    };
  }, [desk]);

  useEffect(() => {
    if (!desk) return;

    const resultEvent = `desk:${desk.id}:updateResult`;

    socket.on(resultEvent, (result: string) => {
      setGameResult(result);
      setChangeResult((prev) => prev + 1);
    });

    return () => {
      socket.off(resultEvent);
    };
  }, [desk]);

  useEffect(() => {
    if (!desk?.id) return;

    const event = `desk:${desk.id}:invalid-game`;

    socket.on(event, () => {
      setFirstCard(null);
      setCards({
        banker: [],
        player1: [],
        player2: [],
        player3: [],
      });
      setResultMap({
        banker: "",
        player1: "",
        player2: "",
        player3: "",
      });
      setGameResult("");
    });

    return () => {
      socket.off(event);
    };
  }, [desk?.id]);

  useEffect(() => {
    if (!gameResult) return;

    const timer = setTimeout(() => {
      setFirstCard(null);
      setCards({
        banker: [],
        player1: [],
        player2: [],
        player3: [],
      });
      setResultMap({
        banker: "",
        player1: "",
        player2: "",
        player3: "",
      });
      setGameResult("");
    }, 5000);

    return () => clearTimeout(timer);
  }, [changeResult, gameResult]);

  const getRank = (card: string) => card.slice(1);

  const niuPoint = (rank: string) => {
    if (["J", "Q", "K"].includes(rank)) return 10;
    if (rank === "1") return 1;
    return Number(rank);
  };

  const calcNiu = (cards: string[]) => {
    const values = cards.map((c) => niuPoint(getRank(c)));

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

  const formatNiu = (n: number) => {
    if (n === 10) return "牛牛";
    if (n === 0) return "无牛";
    return `牛${n}`;
  };

  return (
    <>
      {firstCard && (
        <div className="flex flex-wrap justify-between gap-1 p-1 w-full bg-black/70">
          {/* ARROW CARD SLOT */}
          <div className="shadow-lg bg-transparent flex justify-center items-center">
            <div className="border-3 border-green-500 rounded-xl p-1">
              <img
                src={`/images/cards/${firstCard}.jpg`}
                className="w-22 h-32 rounded-sm"
              />
            </div>
          </div>

          {/* BANKER + PLAYERS */}
          {(["banker", "player1", "player2", "player3"] as Seat[]).map(
            (seat) => (
              <div
                key={seat}
                className={cn(
                  "shadow-lg p-0 flex justify-center items-center",
                  seat === "banker"
                    ? "border-none"
                    : "border-3 rounded-xl border-blue-500"
                )}
              >
                <div
                  className={cn(
                    "grid gap-2 justify-items-center",
                    seat === "banker"
                      ? "grid-cols-6 border-3 border-red-500 rounded-xl"
                      : "grid-cols-3"
                  )}
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="w-22 h-32 p-1">
                      {cards[seat][i] && (
                        <img
                          src={`/images/cards/${cards[seat][i]}.jpg`}
                          className="object-contain rounded-sm"
                        />
                      )}
                    </div>
                  ))}

                  <div className="flex flex-col justify-between font-bold text-2xl p-3">
                    <span
                      className={cn(
                        seat === "banker" ? "text-red-500" : "text-blue-500"
                      )}
                    >
                      {seat === "banker"
                        ? "庄"
                        : `闲${seat.replace("player", "")}`}
                    </span>
                    <span className="text-white">{resultMap[seat]}</span>
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      )}
    </>
  );
};

export default CardBoard;
