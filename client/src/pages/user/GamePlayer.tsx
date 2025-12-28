import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Icon } from "@iconify/react";
import { Icons } from "@/components/ui/icons";
import { Desk } from "@/types";
import { getGameInfos } from "@/api/user";
import NiuniuResultTable from "./niuniu/ResultTable";
import NiuniuCardBoard from "./niuniu/CardBoard";
import NResultTable from "./baccarat_n/ResultTable";
import BResultTable from "./baccarat_b/ResultTable";
import GResultTable from "./baccarat_g/ResultTable";
import CardBoard from "./baccarat_g/CardBoard";
import LonghuResultTable from "./longhu/ResultTable";
import LonghuCardBoard from "./longhu/CardBoard";
import { getSocket } from "@/lib/socket";
import { getUser } from "@/api/admin/user";
import { useGameContext } from "@/contexts/GameContext";

interface GamePlayerProps {
  desk: Desk;
  onBack: () => void;
}

const GamePlayer: React.FC<GamePlayerProps> = ({ desk, onBack }) => {
  const [showInfo, setShowInfo] = useState(true);
  const [sessionCount, setSessionCount] = useState<number>();
  const [deskTimer, setDeskTimer] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const playerID = Number(localStorage.getItem("playerID"));
  const {
    status,
    setStatus,
    betBalance,
    player,
    setPlayer,
    lastRound,
    setLastRound,
    refreshKey,
  } = useGameContext();

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.error("Fullscreen error:", err);
        toast.error("Error enabling fullscreen");
      });
    } else {
      document.exitFullscreen();
    }
  };

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  useEffect(() => {
    if (!playerID) return;
    fetchPlayer(playerID);
  }, [playerID, refreshKey]);

  const fetchPlayer = async (playerID: number) => {
    try {
      const data = await getUser(playerID);
      setPlayer(data);
    } catch (error) {
      console.error("Error fetching player", error);
      toast.error("Something went wrong.");
    }
  };

  useEffect(() => {
    const fetchGameInfos = async () => {
      if (!desk.desk_no) return;
      try {
        const result = await getGameInfos(desk.id);
        setSessionCount(result.data.sessionCount);
        setLastRound(result.data.lastRound);
        setStatus(result.data.lastRound.status);
      } catch (error) {
        console.error("Error fetching game info", error);
        toast.error("Something went wrong.");
      }
    };
    fetchGameInfos();
  }, [desk, refreshKey]);

  useEffect(() => {
    const socket = getSocket();

    const timerEvent = `desk:${desk.id}:updateTimer`;
    const statusEvent = `desk:${desk.id}:updateStatus`;

    socket.on(timerEvent, (t: number) => {
      setDeskTimer(t);
    });

    socket.on(statusEvent, (s: string) => {
      setStatus(s);
    });

    return () => {
      socket.off(timerEvent);
      socket.off(statusEvent);
    };
  }, [desk]);

  const statusName = () => {
    if (status === "betting") return deskTimer;
    if (status === "dealing") return "开牌";
    if (status === "finished") return "派彩";
    if (status === "active") return "派彩";
  };

  return (
    <div className="relative flex flex-col w-full h-full bg-black overflow-hidden">
      <div className="absolute top-15 left-100 transform -translate-x-1/2 w-28 h-28 z-50">
        {status === "betting" ? (
          <div className="relative w-28 h-28 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90">
              <circle
                cx="50%"
                cy="50%"
                r="48"
                stroke="rgba(0,0,0,0.8)"
                strokeWidth="6"
                fill="rgba(0,0,0,0.6)"
              />
              <circle
                cx="50%"
                cy="50%"
                r="48"
                stroke={`url(#gradientStroke)`}
                strokeWidth="6"
                fill="transparent"
                strokeDasharray="301"
                strokeDashoffset={301 - (deskTimer / 30) * 301}
                strokeLinecap="round"
                style={{ transition: "stroke-dashoffset 1s linear" }}
              />
              <defs>
                <linearGradient id="gradientStroke" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#FFD700" />
                  <stop offset="100%" stopColor="#FF0000" />
                </linearGradient>
              </defs>
            </svg>
            <span className="absolute text-white text-3xl font-bold">
              {deskTimer}
            </span>
          </div>
        ) : (
          <div className="w-28 h-28 rounded-full bg-black/70 text-white flex items-center justify-center border border-black text-xl font-bold">
            {statusName()}
          </div>
        )}
      </div>
      <div className="relative flex-grow w-full overflow-hidden bg-black">
        <iframe
          src="https://cctv.yarchang.net/5efd5130-e4ef-499f-9c88-a153dfc9cf76.html?controls=0&autoplay=1&mute=1"
          allow="autoplay; encrypted-media"
          allowFullScreen={false}
          className="absolute top-1/2 left-1/2 w-full h-full -translate-x-1/2 -translate-y-1/2 pointer-events-none border-none"
        />

        <div className="absolute top-1 gap-5 right-2 flex flex-col items-end z-40">
          <div className="flex gap-2 px-4 py-1 bg-gradient-to-b from-[#8b5e34]/90 to-[#4a362a]/70 rounded-bl-lg">
            <button
              onClick={() => setShowInfo(!showInfo)}
              className="text-yellow-500 hover:scale-150 px-1 transition-transform"
            >
              <Icon
                icon={
                  showInfo
                    ? "mdi:arrow-down-drop-circle"
                    : "mdi:arrow-up-drop-circle"
                }
                width="28"
              />
            </button>
            <button className="text-yellow-500 hover:scale-150 px-1 transition-transform">
              <Icon icon="solar:question-circle-bold" width="28" />
            </button>

            <button
              onClick={toggleFullScreen}
              className="text-yellow-500 hover:scale-150 px-1 transition-transform"
            >
              <Icon
                icon={isFullscreen ? "flowbite:minimize-outline" : "bx:expand"}
                width="28"
              />
            </button>

            <button className="text-yellow-500 hover:scale-150 px-1 transition-transform">
              <Icon icon="lsicon:setting-filled" width="28" />
            </button>
            <button
              onClick={() => onBack()}
              className="text-yellow-500 hover:scale-150 px-1 transition-transform"
            >
              <Icon icon="ion:arrow-redo" width="28" />
            </button>
          </div>

          {showInfo && (
            <div className="bg-[#3b2c1a]/95 text-yellow-100 text-sm p-3 rounded-bl-xl w-48 shadow-lg border border-yellow-700 backdrop-blur-sm">
              <div className="flex justify-between">
                <span>房间：</span>
                <span className="font-semibold">{desk.name}</span>
              </div>
              <div className="flex justify-between">
                <span>场次：</span>
                <span className="font-semibold">
                  第{sessionCount}-{lastRound?.round_no}局
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>限红：</span>
                <span className="font-semibold flex items-center gap-1">
                  <Icons.circleAlert size={14} className="text-yellow-400" />
                  10-5000
                </span>
              </div>
              <div className="flex justify-between">
                <span>余额：</span>
                <span className="font-semibold">{player?.balance}</span>
              </div>
              <div className="flex justify-between">
                <span>已下注：</span>
                <span className="font-semibold">{betBalance}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="w-full shrink-0 z-20">
        {desk?.game?.type === "NIUNIU" && (
          <div className="absolute bottom-0 border-neutral-700 left-0 w-full">
            <div className="absolute bottom-0 left-0 w-full z-10">
              <NiuniuCardBoard desk={desk} />
            </div>
            <NiuniuResultTable desk={desk} />
          </div>
        )}

        {desk.game?.type === "BACCARAT" && (
          <div className="absolute bottom-0 border-neutral-700 left-0 w-full">
            {desk?.baccarat_type === "N" && <NResultTable desk={desk} />}
            {desk?.baccarat_type === "G" && (
              <div className="relative w-full">
                <GResultTable desk={desk} />
                <div className="absolute bottom-0 left-0 w-full z-50 pointer-events-none">
                  <CardBoard desk={desk} />
                </div>
              </div>
            )}
            {desk?.baccarat_type === "B" && <BResultTable desk={desk} />}
          </div>
        )}

        {desk?.game?.type === "LONGHU" && (
          <div className="absolute bottom-0 border-neutral-700 left-0 w-full">
            <LonghuResultTable desk={desk} />
            <div className="absolute bottom-0 left-0 w-full">
              <LonghuCardBoard desk={desk} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GamePlayer;
