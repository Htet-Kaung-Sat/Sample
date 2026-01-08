import { Desk } from "@/types";
import { getSocket } from "@/lib/socket";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface GamePlayerProps {
  desk: Desk;
}

type PlayerCardMap = {
  p1: string | null;
  p2: string | null;
  p3: string | null;
};

type BankerCardMap = {
  b1: string | null;
  b2: string | null;
  b3: string | null;
};

const CardBoard: React.FC<GamePlayerProps> = ({ desk }) => {
  const [playerCards, setPlayerCards] = useState<PlayerCardMap>({
    p1: null,
    p2: null,
    p3: null,
  });

  const [bankerCards, setBankerCards] = useState<BankerCardMap>({
    b1: null,
    b2: null,
    b3: null,
  });
  const [gameResult, setGameResult] = useState<string>("");
  const [changeResult, setChangeResult] = useState(0);
  const winners = gameResult ? gameResult.split("|") : [];

  const socket = getSocket();

  useEffect(() => {
    if (!desk) return;

    const eventName = `desk:${desk.id}:dealCard`;

    socket.on(eventName, (payload) => {
      const { cards } = payload;
      if (!cards) return;

      setPlayerCards({
        p1: cards.player?.p1 ?? null,
        p2: cards.player?.p2 ?? null,
        p3: cards.player?.p3 ?? null,
      });

      setBankerCards({
        b1: cards.banker?.b1 ?? null,
        b2: cards.banker?.b2 ?? null,
        b3: cards.banker?.b3 ?? null,
      });
    });

    return () => {
      socket.off(eventName);
    };
  }, [desk]);

  useEffect(() => {
    if (!desk) return;

    const event = `desk:${desk.id}:deleteLastCard`;

    socket.on(event, ({ position }) => {
      if (!position) return;

      if (position.startsWith("p")) {
        setPlayerCards((prev) => ({
          ...prev,
          [position]: null,
        }));
      }

      if (position.startsWith("b")) {
        setBankerCards((prev) => ({
          ...prev,
          [position]: null,
        }));
      }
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
    if (!gameResult) return;

    const timer = setTimeout(() => {
      setPlayerCards({
        p1: null,
        p2: null,
        p3: null,
      });
      setBankerCards({
        b1: null,
        b2: null,
        b3: null,
      });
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

  const toCardArray = (obj: Record<string, string | null>) =>
    Object.values(obj).filter(Boolean) as string[];

  const playerPoint = calculateDisplayPoint(toCardArray(playerCards));
  const bankerPoint = calculateDisplayPoint(toCardArray(bankerCards));

  const displayPlayerCards = [playerCards.p3, playerCards.p1, playerCards.p2];
  const displayBankerCards = [bankerCards.b1, bankerCards.b2, bankerCards.b3];
  const hasAnyPlayerCard = Object.values(playerCards).some(Boolean);

  const CardSlot = ({ card }: { card: string | null }) => (
    <div className="w-30 h-[170px] flex items-center justify-center">
      {card && (
        <img
          src={`/images/cards/${card}.jpg`}
          className="w-full h-full rounded-md shadow-md"
        />
      )}
    </div>
  );

  return (
    <>
      {hasAnyPlayerCard && (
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
              <div className="flex gap-4">
                {displayPlayerCards.map((card, i) => (
                  <CardSlot key={i} card={card} />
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
              <div className="flex gap-4">
                {displayBankerCards.map((card, i) => (
                  <CardSlot key={i} card={card} />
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
