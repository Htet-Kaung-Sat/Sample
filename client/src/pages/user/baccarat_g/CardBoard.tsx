import { Desk } from "@/types";
import { getSocket } from "@/lib/socket";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface GamePlayerProps {
  desk: Desk;
}

const CardBoard: React.FC<GamePlayerProps> = ({ desk }) => {
  const [playerCards, setPlayerCards] = useState<string[]>([]);
  const [bankerCards, setBankerCards] = useState<string[]>([]);
  const [gameResult, setGameResult] = useState<string>("");
  const [changeResult, setChangeResult] = useState(0);
  const winners = gameResult ? gameResult.split("|") : [];

  const socket = getSocket();

  useEffect(() => {
    if (!desk) return;

    socket.on(`desk:${desk.id}:dealCard`, (payload) => {
      const { target, step, card } = payload;

      if (target === "player") {
        setPlayerCards((prev) => {
          const updated = [...prev];
          updated[step - 1] = card;
          return updated;
        });
      }

      if (target === "banker") {
        setBankerCards((prev) => {
          const updated = [...prev];
          updated[step - 1] = card;
          return updated;
        });
      }
    });

    return () => {
      socket.off(`desk:${desk.id}:dealCard`);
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
    if (!gameResult) return;

    const timer = setTimeout(() => {
      setPlayerCards([]);
      setBankerCards([]);
      setGameResult("");
    }, 5000);

    return () => clearTimeout(timer);
  }, [changeResult, gameResult]);

  const getRank = (card: string) => {
    return card.slice(1);
  };

  const baccaratPoint = (rank: string) => {
    if (["10", "J", "Q", "K"].includes(rank)) return 0;
    return Number(rank);
  };

  const calculateDisplayPoint = (cards: string[]) => {
    if (cards.length === 0) return 0;

    if (cards.length === 1) {
      return baccaratPoint(getRank(cards[0]));
    }

    const total = cards.reduce((sum, card) => {
      return sum + baccaratPoint(getRank(card));
    }, 0);

    return total % 10;
  };

  const playerPoint = calculateDisplayPoint(playerCards);
  const bankerPoint = calculateDisplayPoint(bankerCards);

  return (
    <>
      {playerCards.length > 0 && (
        <div className="flex w-full bg-black/80 overflow-hidden gap-5 border-2 border-white/20">
          <div
            className={cn(
              "flex-1 bg-blue-800/30 flex items-end justify-end p-5 transition-all duration-500 border-4",
              winners.includes("player")
                ? "animate-flash-border border-yellow-400"
                : "border-transparent"
            )}
          >
            <div className="flex items-center gap-5">
              {/* PLAYER */}
              <div className="flex gap-2">
                {playerCards.map((c, i) => (
                  <img
                    key={i}
                    src={`/images/cards/${c}.jpg`}
                    className="w-30 rounded-md shadow-md z-10"
                  />
                ))}
              </div>

              <div className="flex flex-col items-center text-white font-bold text-5xl ml-12">
                <span>闲</span>
                <span className="text-white text-xl">{playerPoint}</span>
              </div>
            </div>
          </div>

          <div
            className={cn(
              "flex-1 bg-red-800/30 flex p-5 transition-all duration-500 border-4",
              winners.includes("banker")
                ? "animate-flash-border border-yellow-400"
                : "border-transparent"
            )}
          >
            <div className="flex items-center gap-5">
              <div className="flex flex-col items-center text-white font-bold text-5xl mr-12">
                <span>庄</span>
                <span className="text-white text-xl">{bankerPoint}</span>
              </div>

              {/* BANKER */}
              <div className="flex gap-2">
                {bankerCards.map((c, i) => (
                  <img
                    key={i}
                    src={`/images/cards/${c}.jpg`}
                    className="w-30 rounded-md shadow-md z-10"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CardBoard;
