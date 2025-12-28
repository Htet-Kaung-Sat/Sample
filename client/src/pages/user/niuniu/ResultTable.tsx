import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Desk, NiuniuResult, WinCount } from "@/types";
import { getNiuniuResultsByTable } from "@/api/operator";
import BettingBoard from "./BettingBoard";
import { cn } from "@/lib/utils";
import { useGameContext } from "@/contexts/GameContext";
import { Icon } from "@iconify/react";

type GamePlayerProps = {
  desk: Desk;
};

const player_rows = ["庄", "闲1", "闲2", "闲3"];

const ResultTable: React.FC<GamePlayerProps> = ({ desk }) => {
  const [niuniuResults, setNiuniuResults] = useState<NiuniuResult[]>([]);
  const [winCount, setWinCount] = useState<WinCount>();

  const { status } = useGameContext();

  useEffect(() => {
    if (status !== "finished") return;
    fetchNiuniuResults();
  }, [status]);

  useEffect(() => {
    fetchNiuniuResults();
  }, []);

  const fetchNiuniuResults = async () => {
    try {
      const result = await getNiuniuResultsByTable(desk.id);
      setNiuniuResults(result.data.niuniuResults);
      setWinCount(result.data.winCount);
    } catch (err) {
      console.error("Failed to fetch Baccarat results:", err);
    }
  };

  return (
    <div className="w-full">
      <BettingBoard desk={desk} />

      <div className="flex justify-between h-20">
        <div className="flex items-center gap-2 bg-black h-10 mt-10 w-full">
          <Button variant="ghost" className="text-white text-3xl">
            <Icon icon="lsicon:switch-outline" className="!w-12 !h-12" />
            切换视频
          </Button>
          <Button variant="ghost" className="text-white text-3xl">
            <Icon
              icon="streamline-ultimate:synchronize-refresh-arrow-bold"
              className="!w-8 !h-8"
            />
            刷新视频
          </Button>
        </div>
      </div>

      <Card className="w-full p-0 rounded-none border-none z-5">
        <CardContent className="p-0">
          <div className="flex w-full">
            <div className="flex flex-col bg-[#3a2f1d] text-white text-center font-bold min-w-[160px]">
              <div className="flex items-center justify-between px-2 gap-5 py-1 border-none">
                <span className="text-sky-300 text-4xl">闲1</span>
                <span className="text-white text-4xl">{winCount?.player1}</span>
              </div>
              <div className="flex items-center justify-between px-2 gap-5 py-1 border-none">
                <span className="text-sky-300 text-4xl">闲2</span>
                <span className="text-white text-4xl">{winCount?.player2}</span>
              </div>
              <div className="flex items-center justify-between px-2 gap-5 py-1 border-none">
                <span className="text-sky-300 text-4xl">闲3</span>
                <span className="text-white text-4xl">{winCount?.player3}</span>
              </div>
              <div className="flex items-center justify-between px-2 gap-5 py-1 border-none">
                <span className="text-white text-4xl">总数</span>
                <span className="text-white text-4xl">
                  {(winCount?.player1 ?? 0) +
                    (winCount?.player2 ?? 0) +
                    (winCount?.player3 ?? 0)}
                </span>
              </div>
            </div>

            <div className="w-full">
              <div className="grid grid-cols-[50px_repeat(35,minmax(0,1fr))] grid-rows-4 gap-[1px] bg-gray-400 w-full">
                {player_rows.map((label, rowIndex) => (
                  <React.Fragment key={rowIndex}>
                    <div
                      className={cn(
                        "flex items-center justify-center bg-white font-bold border border-gray-300 text-2xl",
                        rowIndex === 0 ? "text-red-500" : "text-cyan-400"
                      )}
                    >
                      {label}
                    </div>

                    {(() => {
                      const results =
                        niuniuResults && niuniuResults.length > 0
                          ? niuniuResults.slice(-35)
                          : [];

                      const filledResults = [
                        ...results,
                        ...Array(35 - results.length).fill(null),
                      ];

                      return filledResults.map((result, colIndex) => {
                        if (!result)
                          return (
                            <div
                              key={`${rowIndex}-${colIndex}`}
                              className="bg-white border border-gray-300 aspect-square"
                            />
                          );

                        let value: string | number | null = null;
                        let isWin = false;

                        if (rowIndex === 0) value = result.banker ?? null;
                        if (rowIndex === 1) {
                          value = result.player1 ?? null;
                          isWin = result.player1Win ?? false;
                        }
                        if (rowIndex === 2) {
                          value = result.player2 ?? null;
                          isWin = result.player2Win ?? false;
                        }
                        if (rowIndex === 3) {
                          value = result.player3 ?? null;
                          isWin = result.player3Win ?? false;
                        }

                        const circleColor =
                          rowIndex === 0 ? "bg-red-600" : "bg-blue-600";

                        return (
                          <div
                            key={`${rowIndex}-${colIndex}`}
                            className="relative flex items-center justify-center bg-white border border-gray-300 aspect-square"
                          >
                            {value !== null && value !== undefined && (
                              <div
                                className={cn(
                                  "flex items-center justify-center rounded-full w-10 h-10 text-white font-bold text-sm",
                                  circleColor
                                )}
                              >
                                {value}
                              </div>
                            )}

                            {isWin && (
                              <span className="absolute bottom-[-2px] text-md font-bold text-white-yellow-stroke">
                                win
                              </span>
                            )}
                          </div>
                        );
                      });
                    })()}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ResultTable;
