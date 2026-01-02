import { Desk } from "@/types";
import { getSocket } from "@/lib/socket";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface GamePlayerProps {
  desk: Desk;
}

const CardBoard: React.FC<GamePlayerProps> = ({ desk }) => {
  const [dragonCard, setDragonCard] = useState<string | null>(null);
  const [tigerCard, setTigerCard] = useState<string | null>(null);
  const [gameResult, setGameResult] = useState<string>("");
  const [changeResult, setChangeResult] = useState(0);
  const winners = gameResult ? gameResult.split("|") : [];

  const socket = getSocket();

  useEffect(() => {
    if (!desk) return;

    socket.on(`desk:${desk.id}:dealCard`, (payload) => {
      const { target, card } = payload;

      if (target === "dragon") {
        setDragonCard(card);
      }
      if (payload.target === "tiger") {
        setTigerCard(card);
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
      setDragonCard(null);
      setTigerCard(null);
      setGameResult("");
    }, 5000);

    return () => clearTimeout(timer);
  }, [changeResult, gameResult]);

  const getPoint = (card: string | null) => {
    if (!card) return "";

    const rank = card.slice(1);

    if (rank === "A") return "1";
    if (rank === "J") return "11";
    if (rank === "Q") return "12";
    if (rank === "K") return "13";

    return rank;
  };

  if (!dragonCard && !tigerCard) return null;

  return (
    <>
      <div className="flex w-full bg-black/80 overflow-hidden gap-5 border-2 border-white/20">
        <div
          className={cn(
            "flex-1 bg-red-800/30 flex items-end justify-end p-5 transition-all duration-500 border-4",
            winners.includes("dragon")
              ? "animate-flash-border border-yellow-400"
              : "border-transparent"
          )}
        >
          <div className="flex items-center gap-5">
            {/* DRAGON */}
            <div className="flex gap-2">
              <img
                src={
                  dragonCard
                    ? `/images/cards/${dragonCard}.jpg`
                    : "/images/cards/back.jpg"
                }
                className="w-40 h-56 rounded-lg shadow-md z-20"
              />
            </div>

            <div className="flex flex-col items-center text-white font-bold text-5xl ml-12">
              <span>龙</span>
              <span className="text-white text-xl">{getPoint(dragonCard)}</span>
            </div>
          </div>
        </div>

        <div
          className={cn(
            "flex-1 bg-blue-800/30 flex p-5 transition-all duration-500 border-4",
            winners.includes("tiger")
              ? "animate-flash-border border-yellow-400"
              : "border-transparent"
          )}
        >
          <div className="flex items-center gap-5">
            <div className="flex flex-col items-center text-white font-bold text-5xl mr-12">
              <span>虎</span>
              <span className="text-white text-xl">{getPoint(tigerCard)}</span>
            </div>

            {/* TIGER */}
            <div className="flex gap-2">
              <img
                src={
                  tigerCard
                    ? `/images/cards/${tigerCard}.jpg`
                    : "/images/cards/back.jpg"
                }
                className="w-40 h-56 rounded-lg shadow-md z-20"
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CardBoard;
