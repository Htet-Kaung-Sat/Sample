import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import VideoIframe from "./VideoIframe";
import { cn } from "@/lib/utils";
import { getSocket } from "@/lib/socket";
import { getGames } from "@/api/admin/game";
import { useLoading } from "@/contexts/LoadingContext";
import { Desk, Game } from "@/types";
import { toast } from "sonner";
import { getDesks } from "@/api/admin/desk";
import GamePlayer from "./GamePlayer";
import { GameProvider } from "@/contexts/GameContext";

const Home = () => {
  const navigate = useNavigate();
  const { setIsLoading } = useLoading();
  const [time, setTime] = useState(new Date());
  const dateStr = time.toLocaleDateString();
  const timeStr = time.toLocaleTimeString();
  const [deskTimer, setDeskTimer] = useState(0);
  const [selectedGame, setSelectedGame] = useState<number>(0);
  const [selectedDesk, setSelectedDesk] = useState<Desk | null>(null);
  const [games, setGames] = useState<Game[]>([]);
  const [desks, setDesks] = useState<Desk[]>([]);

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
    <div className="h-screen overflow-hidden flex flex-col">
      {selectedDesk ? (
        <GameProvider>
          <GamePlayer
            desk={selectedDesk}
            onBack={() => setSelectedDesk(null)}
          />
        </GameProvider>
      ) : (
        <>
          <div className="h-16 bg-gradient-to-r from-[#3b2a1f] to-[#2c1f16] flex px-4 text-white">
            <div className="flex items-center w-full gap-1">
              <Icon icon="el:speaker" width="24" className="text-[#d29b24]" />
              <div className="flex-1 bg-gray-900 rounded-tl-lg rounded-l-lg px-2 overflow-hidden">
                <span className="text-lg whitespace-nowrap overflow-hidden text-ellipsis block animate-marquee">
                  办理；详情请您咨询客服，感谢您的支持！请以准公司官方网址：m.870213011.com、pc.870213011.com
                </span>
              </div>

              <div className="ml-2 flex items-center gap-1">
                <button className="text-[#d29b24] transform transition-transform duration-200 hover:scale-150">
                  <Icon icon="uim:calender" width="32" />
                </button>
                <button className="text-[#d29b24] transform transition-transform duration-200 hover:scale-150">
                  <Icon icon="solar:question-circle-bold" width="32" />
                </button>
                <button className="text-[#d29b24] transform transition-transform duration-200 hover:scale-150">
                  <Icon icon="bx:expand" width="32" />
                </button>
                <button className="text-[#d29b24] transform transition-transform duration-200 hover:scale-150">
                  <Icon icon="solar:settings-bold" width="32" />
                </button>
                <button className="text-[#d29b24] transform transition-transform duration-200 hover:scale-150">
                  <Icon icon="mdi:notebook-edit" width="32" />
                </button>
                <button
                  onClick={handleLogout}
                  className="text-[#d29b24] transform transition-transform duration-200 hover:scale-150"
                >
                  <Icon
                    icon="material-symbols:exit-to-app-rounded"
                    width="32"
                  />
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-1 overflow-hidden">
            {/* Sidebar */}
            <div className="bg-[#2c1f16] flex flex-col gap-3 w-[150px]">
              <div className="flex items-center justify-center">
                <img
                  src="/images/logo.png"
                  alt="card-grid"
                  className="w-25 object-contain"
                />
              </div>

              <div className="flex flex-col items-center p-2 gap-1">
                <div className="flex items-center text-sm text-yellow-200 bg-gray-900 rounded-xl w-full py-1 px-2 gap-1">
                  <Icon icon="ph:user-circle-fill" width="26" />
                  <span>kyaw</span>
                </div>
                <div className="flex items-center text-sm text-yellow-200 bg-gray-900 rounded-xl w-full py-1 px-2 gap-1">
                  <Icon icon="pepicons-pop:yen-circle-filled" width="20" />
                  <span>1000</span>
                </div>
              </div>

              <Button
                onClick={() => setSelectedGame(0)}
                variant={selectedGame === null ? "default" : "secondary"}
                className={`text-2xl p-6 text-white rounded-none rounded-tl-2xl ${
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
                  className={`text-2xl p-6 text-white rounded-none rounded-tl-2xl ${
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
                className="text-2xl p-6 text-white rounded-none rounded-tl-2xl bg-[#8b5e34] hover:bg-[#9a6d40]"
              >
                多台下注
              </Button>

              <div className="text-lg text-center text-gray-400">
                {dateStr}
                <br />
                {timeStr}
              </div>
              <Button
                variant="secondary"
                className={cn(
                  "bg-[#8b5e34] hover:bg-[#9a6d40] text-2xl p-6 text-white text-yellow-400",
                  "rounded-none mt-auto flex items-center justify-center gap-1"
                )}
              >
                <Icon icon="mdi:customer-service" className="!w-8 !h-8" />
                在线客服
              </Button>
            </div>

            {/* Game Tables */}
            <div className="flex-1 bg-[#1e1611] overflow-hidden">
              <div className="h-full p-4">
                <ScrollArea className="h-full p-4 scrollbar-hide">
                  <div className="grid grid-cols-2 gap-4">
                    {filteredDesks.map((desk) => (
                      <Card
                        key={desk.id}
                        onClick={() => handleSelectDesk(desk)}
                        className="bg-[#4a362a] rounded-sm border border-gray-600 text-white py-0 gap-0"
                      >
                        <CardHeader className="flex justify-between items-center">
                          <CardTitle className="text-white text-2xl font-bold">
                            {desk.name}
                          </CardTitle>
                          <div className="bg-black text-white text-xl px-5 py-1 rounded">
                            {deskTimer > 0 ? deskTimer : "开牌"}
                          </div>
                        </CardHeader>

                        <CardContent className="p-1 flex items-center justify-center">
                          <img
                            src="/images/result.png"
                            alt="result"
                            className="w-full"
                          />
                        </CardContent>

                        <CardFooter>
                          <div className="grid grid-cols-4 gap-4 pb-3">
                            <div className="flex gap-2">
                              <span className="text-cyan-400">闲1</span>
                              <span>0</span>
                            </div>
                            <div className="flex gap-2">
                              <span className="text-cyan-400">闲2</span>
                              <span>0</span>
                            </div>
                            <div className="flex gap-2">
                              <span className="text-cyan-400">闲3</span>
                              <span>0</span>
                            </div>
                            <div className="flex gap-2">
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
            </div>

            {/* CCTV Streaming */}
            <div className="w-[250px] bg-[#2c1f16] p-3">
              <div className="flex flex-col gap-0">
                <div className="w-full h-auto flex items-center justify-center">
                  <VideoIframe src="https://cctv.yarchang.net/5efd5130-e4ef-499f-9c88-a153dfc9cf76.html" />
                </div>

                <div className="w-full flex items-center justify-center">
                  <VideoIframe src="https://cctv.yarchang.net/6a5f2057-bafe-4658-a718-ac2c803b3304.html" />
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Home;
