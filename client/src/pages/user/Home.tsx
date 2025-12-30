import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";

import { getDesks } from "@/api/admin/desk";
import { getGames } from "@/api/admin/game";
import { useLoading } from "@/contexts/LoadingContext";
import { useScaleLayout } from "@/hooks/useScaleLayout";
import { getSocket } from "@/lib/socket";
import { cn } from "@/lib/utils";
import { Desk, Game } from "@/types";
import { Icon } from "@iconify/react";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import GamePlayer from "./GamePlayer";
import VideoIframe from "./VideoIframe";
import { useGameContext } from "@/contexts/GameContext";
import { getUser } from "@/api/admin/user";

const Home = () => {
  const navigate = useNavigate();
  const playerID = Number(localStorage.getItem("playerID"));
  const { setIsLoading } = useLoading();
  const [time, setTime] = useState(new Date());
  const dateStr = time.toLocaleDateString();
  const timeStr = time.toLocaleTimeString();
  const [deskTimer, setDeskTimer] = useState(0);
  const [selectedGame, setSelectedGame] = useState<number>(0);
  const [selectedDesk, setSelectedDesk] = useState<Desk | null>(null);
  const [games, setGames] = useState<Game[]>([]);
  const [desks, setDesks] = useState<Desk[]>([]);
  const { user, setUser, refreshKey } = useGameContext();

  const scale = useScaleLayout();
  const [isFullscreen, setIsFullscreen] = useState(false);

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
    const initialize = async () => {
      fetchDesks();
      fetchGames();
    };
    initialize();
  }, []);

  const fetchGames = async () => {
    try {
      setIsLoading(true);
      const result = await getGames();
      setGames(result.data.games);
    } catch (error) {
      console.error("Error fetching games", error);
      toast.error("Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchDesks = async () => {
    try {
      setIsLoading(true);
      const result = await getDesks({ include: "game" });
      setDesks(result.data.desks);
    } catch (error) {
      console.error("Error fetching desks", error);
      toast.error("Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!playerID) return;
    fetchPlayer(playerID);
  }, [playerID, refreshKey]);

  const fetchPlayer = async (playerID: number) => {
    try {
      const data = await getUser(playerID);
      setUser(data);
    } catch (error) {
      console.error("Error fetching player", error);
      toast.error("Something went wrong.");
    }
  };

  useEffect(() => {
    const socket = getSocket();

    socket.on("user:updateTimer", (t: number) => {
      setDeskTimer(t);
    });

    return () => {
      socket.off("user:updateTimer");
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleSelectDesk = async (desk: Desk) => {
    setSelectedDesk(desk);
  };

  const handleLogout = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    localStorage.clear();
    navigate("/login");
  };

  const filteredDesks =
    selectedGame === 0
      ? desks
      : desks.filter((desk) => desk.game?.id === selectedGame);

  return (
    <div className="h-screen w-screen overflow-hidden bg-black flex items-center justify-center">
      <div
        style={{
          width: "1920px",
          height: "1080px",
          transform: `scale(${scale})`,
          transformOrigin: "center center",
        }}
        className="flex flex-col shrink-0 overflow-hidden"
      >
        {selectedDesk ? (
          <GamePlayer
            desk={selectedDesk}
            onBack={() => setSelectedDesk(null)}
          />
        ) : (
          <>
            <div className=" bg-gradient-to-r from-[#3b2a1f] to-[#2c1f16] flex px-4 text-white shrink-0">
              <div className="flex items-center w-full gap-1 ms-4 mb-15 mt-2">
                <Icon icon="el:speaker" width="35" className="text-[#d29b24]" />
                <div className="flex-1 bg-gray-900 rounded-tl-lg rounded-l-lg ms-2 px-4 overflow-hidden">
                  <span className="text-3xl whitespace-nowrap overflow-hidden text-ellipsis block animate-marquee py-1">
                    办理；详情请您咨询客服，感谢您的支持！请以准公司官方网址：m.870213011.com、pc.870213011.com
                  </span>
                </div>

                <div className="ml-2 flex items-center gap-1">
                  <button className="text-[#d29b24] transform transition-transform duration-200 hover:scale-150">
                    <Icon icon="uim:calender" width="45" />
                  </button>
                  <button className="text-[#d29b24] transform transition-transform duration-200 hover:scale-150">
                    <Icon icon="solar:question-circle-bold" width="45" />
                  </button>
                  <button
                    onClick={toggleFullScreen}
                    className="text-[#d29b24] hover:scale-150 transition-transform"
                  >
                    <Icon
                      icon={
                        isFullscreen ? "flowbite:minimize-outline" : "bx:expand"
                      }
                      width="45"
                    />
                  </button>
                  <button className="text-[#d29b24] transform transition-transform duration-200 hover:scale-150">
                    <Icon icon="solar:settings-bold" width="45" />
                  </button>
                  <button className="text-[#d29b24] transform transition-transform duration-200 hover:scale-150">
                    <Icon icon="mdi:notebook-edit" width="45" />
                  </button>
                  <button
                    onClick={handleLogout}
                    className="text-[#d29b24] transform transition-transform duration-200 hover:scale-150"
                  >
                    <Icon
                      icon="material-symbols:exit-to-app-rounded"
                      width="45"
                    />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-1 overflow-hidden">
              <div className="bg-[#2c1f16] flex flex-col gap-3 w-[180px] shrink-0">
                <div className="flex items-center justify-center">
                  <img
                    src="/images/logo.png"
                    alt="card-grid"
                    className="w-35 object-contain"
                  />
                </div>

                <div className="flex flex-col items-center gap-1">
                  <div className="flex items-center text-sm text-yellow-200 bg-gray-900 rounded-xl w-full py-1 px-5 gap-1">
                    <Icon icon="ph:user-circle-fill" width="30" />
                    <span className="text-2xl">{user?.account}</span>
                  </div>
                  <div className="flex items-center text-sm text-yellow-200 bg-gray-900 rounded-xl w-full py-1 px-5 gap-1">
                    <Icon icon="pepicons-pop:yen-circle-filled" width="26" />
                    <span className="text-2xl">{user?.balance}</span>
                  </div>
                </div>
                <div className="flex flex-col items-end me-3 gap-1 text-lg text-yellow-200">
                  <Icon
                    icon="lineicons:refresh-dollar-1"
                    width="45"
                    height="45"
                    style={{
                      strokeWidth: 5.5,
                    }}
                  />
                </div>

                <Button
                  onClick={() => setSelectedGame(0)}
                  variant={selectedGame === null ? "default" : "secondary"}
                  className={`text-3xl p-9 text-white rounded-none rounded-tl-2xl border-none ${
                    selectedGame === 0
                      ? "bg-yellow-600 hover:bg-yellow-700"
                      : "bg-[#8b5e34] hover:bg-[#9a6d40]"
                  }`}
                >
                  全部
                </Button>

                {games.map((g) => (
                  <Button
                    key={g.id}
                    onClick={() => setSelectedGame(g.id)}
                    variant={selectedGame === g.id ? "default" : "secondary"}
                    className={`text-3xl p-9   text-white rounded-none rounded-tl-2xl border-none ${
                      selectedGame === g.id
                        ? "bg-yellow-600 hover:bg-yellow-700"
                        : "bg-[#8b5e34] hover:bg-[#9a6d40]"
                    }`}
                  >
                    {g.name}
                  </Button>
                ))}

                <Button
                  variant="secondary"
                  className="text-3xl p-9 text-white rounded-none rounded-tl-2xl bg-[#8b5e34] hover:bg-[#9a6d40] border-none"
                >
                  多台下注
                </Button>

                <div className="text-3xl text-center text-gray-400">
                  {dateStr}
                  <br />
                  {timeStr}
                </div>
                <Button
                  variant="secondary"
                  className={cn(
                    "bg-[#8b5e34] hover:bg-[#9a6d40] text-3xl p-9  text-yellow-400 border-none",
                    "rounded-none mt-auto flex items-center justify-center gap-1"
                  )}
                >
                  <Icon icon="mdi:customer-service" className="!w-12 !h-12" />
                  在线客服
                </Button>
              </div>

              {/* Game Tables */}
              <div className="flex-1 bg-[#1e1611] overflow-hidden">
                <ScrollArea className="h-full scrollbar-hide">
                  <div className="px-4 py-2 grid grid-cols-2 gap-x-4  gap-y-4">
                    {filteredDesks.map((desk) => (
                      <Card
                        key={desk.id}
                        onClick={() => handleSelectDesk(desk)}
                        className={cn(
                          "bg-[#4a362a] rounded-sm border border-gray-600 text-white py-0 gap-0 cursor-pointer overflow-hidden",
                          "transition-all duration-300 ease-out group",
                          "hover:scale-[1.02] hover:border-yellow-500/50 hover:shadow-[0_0_20px_rgba(210,155,36,0.2)]"
                        )}
                      >
                        <CardHeader className="flex flex-row justify-between items-center py-1">
                          <CardTitle className="text-white text-3xl font-bold">
                            {desk.name}
                          </CardTitle>
                          <div className="bg-black text-white text-3xl px-5 py-1 rounded border border-gray-700">
                            {deskTimer > 0 ? deskTimer : "开牌"}
                          </div>
                        </CardHeader>

                        <CardContent className="px-4 h-[200px]">
                          <img
                            src="/images/result.png"
                            alt="result"
                            className="w-full h-full object-cover"
                          />
                        </CardContent>

                        <CardFooter className="py-2 bg-black/10">
                          <div className="grid grid-cols-4 gap-4 w-full">
                            <div className="flex gap-2 text-lg">
                              <span className="text-cyan-400">闲1</span>
                              <span>0</span>
                            </div>
                            <div className="flex gap-2 text-lg">
                              <span className="text-cyan-400">闲2</span>
                              <span>0</span>
                            </div>
                            <div className="flex gap-2 text-lg">
                              <span className="text-cyan-400">闲3</span>
                              <span>0</span>
                            </div>
                            <div className="flex gap-2 text-lg">
                              <span className="text-white">总数</span>
                              <span>0</span>
                            </div>
                          </div>
                        </CardFooter>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              </div>

              {/* CCTV Streaming */}
              <div className="w-[330px] bg-[#2c1f16] p-4 border-l border-white/5 shrink-0 overflow-hidden">
                <div className="flex flex-col gap-4 ">
                  <div className="rounded-lg overflow-hidden border border-white/10 shadow-lg">
                    <VideoIframe src="https://cctv.yarchang.net/5efd5130-e4ef-499f-9c88-a153dfc9cf76.html" />
                  </div>
                  <div className="rounded-lg overflow-hidden border border-white/10 shadow-lg">
                    <VideoIframe src="https://cctv.yarchang.net/6a5f2057-bafe-4658-a718-ac2c803b3304.html" />
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Home;
