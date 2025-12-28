import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Desk, Result as BaseResult } from "@/types";
import { getGameInfos } from "@/api/operator";
import BettingBoard from "./BettingBoard";
import { cn } from "@/lib/utils";
import { Icon } from "@iconify/react";
import { formatResultDisplay } from "@/utils/FormatResultDisplay";
import { useGameContext } from "@/contexts/GameContext";

type GamePlayerProps = {
  desk: Desk;
};

type BigRoadCell = {
  main: string;
  tieCount: number;
};

type BigRoadColumn = Array<BigRoadCell | null>;

type SmallRoadCell = {
  main: "banker" | "player" | "";
  tieCount: number;
  key: string;
};

type Result = BaseResult & {
  tieCount?: number;
};

const ResultTable: React.FC<GamePlayerProps> = ({ desk }) => {
  const [results, setResults] = useState<Result[]>([]);
  const { status } = useGameContext();

  useEffect(() => {
    if (status !== "finished") return;
    fetchResults();
  }, [status]);

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    try {
      const result = await getGameInfos(desk.id);
      setResults(result.data.results);
    } catch (err) {
      console.error("Failed to fetch Baccarat results:", err);
    }
  };

  const bankerCount = results.filter((r) =>
    r.key.split("|").includes("banker")
  ).length;

  const playerCount = results.filter((r) =>
    r.key.split("|").includes("player")
  ).length;

  const tieCount = results.filter((r) =>
    r.key.split("|").includes("tie")
  ).length;

  const totalCount = bankerCount + playerCount + tieCount;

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
            <div className="flex flex-col bg-[#3a2f1d] text-white text-center font-bold text-xl min-w-[140px]">
              <div className="flex items-center justify-between px-2 py-2 border-none">
                <span className="text-red-500">庄</span>
                <span className="text-white">{bankerCount}</span>
              </div>
              <div className="flex items-center justify-between px-2 py-2 border-none">
                <span className="text-sky-300">闲</span>
                <span className="text-white">{playerCount}</span>
              </div>
              <div className="flex items-center justify-between px-2 py-2 border-none">
                <span className="text-green-500">和</span>
                <span className="text-white">{tieCount}</span>
              </div>
              <div className="flex items-center justify-between px-2 py-2 border-none">
                <span className="text-white">总数</span>
                <span className="text-white">{totalCount}</span>
              </div>
            </div>

            <div className="min-w-[220px]">
              <div className="first-table grid grid-cols-[repeat(8,minmax(0,1fr))] grid-rows-6 gap-[1px] bg-gray-400 w-full">
                {Array.from({ length: 6 }).map((_, rowIndex) =>
                  Array.from({ length: 8 }).map((_, colIndex) => {
                    const index = colIndex * 6 + rowIndex;
                    const result = results[index];

                    if (!result) {
                      return (
                        <div
                          key={`${rowIndex}-${colIndex}`}
                          className="w-7 h-7 bg-white border border-gray-300 aspect-square"
                        />
                      );
                    }

                    const { displayName, color, isBankerPair, isPlayerPair } =
                      formatResultDisplay(result);

                    return (
                      <div
                        key={`${rowIndex}-${colIndex}`}
                        className={`w-7 h-7 bg-white border border-gray-300 aspect-square flex items-center justify-center ${
                          result?.key === "TEMP" ? "animate-pulse" : ""
                        }`}
                      >
                        <div
                          className={cn(
                            "relative flex justify-center items-center w-6 h-6 rounded-full text-sm text-white",
                            `bg-${color}-600`
                          )}
                        >
                          {isBankerPair && (
                            <div
                              className="absolute w-2 h-2 bg-red-600 rounded-full"
                              style={{ top: "0px", left: "1px" }}
                            />
                          )}

                          {isPlayerPair && (
                            <div
                              className="absolute w-2 h-2 bg-blue-600 rounded-full"
                              style={{ bottom: "0px", right: "1px" }}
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

            <div className="min-w-[440px]">
              <div className="second-table grid grid-cols-[repeat(16,minmax(0,1fr))] grid-rows-6 gap-[1px] bg-gray-400 w-full">
                {(() => {
                  const columns: BigRoadColumn[] = [[]];
                  let prevGroup = "";
                  let tieCount = 0;

                  const getMainResult = (key: string) => {
                    const parts = key.split("|");
                    if (parts.includes("banker")) return "banker";
                    if (parts.includes("player")) return "player";
                    if (parts.includes("supertwoSix")) return "supertwoSix";
                    if (parts.includes("superthreeSix")) return "superthreeSix";
                    return "";
                  };

                  const getGroup = (main: string) => {
                    if (
                      main === "banker" ||
                      main === "supertwoSix" ||
                      main === "superthreeSix"
                    ) {
                      return "banker-group";
                    }
                    return main;
                  };

                  results.forEach((res) => {
                    const key = res.key;
                    const parts = key.split("|");

                    const isTie = parts.includes("tie");
                    const main = getMainResult(key);
                    const group = getGroup(main);

                    if (isTie) {
                      const lastCol = columns[columns.length - 1];
                      const lastCell = lastCol[lastCol.length - 1];
                      if (lastCell) {
                        tieCount++;
                        lastCell.tieCount = tieCount;
                      }
                      return;
                    }

                    tieCount = 0;

                    if (group !== prevGroup) tieCount = 0;

                    let lastCol = columns[columns.length - 1];

                    if (
                      lastCol.length > 0 &&
                      getGroup(lastCol[lastCol.length - 1]?.main ?? "") !==
                        group
                    ) {
                      columns.push([]);
                      lastCol = columns[columns.length - 1];
                    }

                    let currentCol = lastCol;

                    if (currentCol.length >= 6) {
                      const prevMain =
                        currentCol[currentCol.length - 1]?.main ?? "";

                      if (getGroup(prevMain) === group) {
                        const newCol = [null, null, null, null, null];
                        columns.push(newCol);
                        currentCol = columns[columns.length - 1];
                      } else {
                        columns.push([]);
                        currentCol = columns[columns.length - 1];
                      }
                    }

                    currentCol[currentCol.length] = {
                      main,
                      tieCount: 0,
                    };

                    prevGroup = group;
                  });

                  const cells = [];
                  for (let row = 0; row < 6; row++) {
                    for (let col = 0; col < 16; col++) {
                      const cell = columns[col]?.[row];

                      let ringColor = "";
                      if (
                        cell?.main === "banker" ||
                        cell?.main === "supertwoSix" ||
                        cell?.main === "superthreeSix"
                      ) {
                        ringColor = "ring-red-500";
                      }
                      if (cell?.main === "player") ringColor = "ring-blue-500";

                      cells.push(
                        <div
                          key={`${row}-${col}`}
                          className="w-7 h-7 bg-white border border-gray-300 flex items-center justify-center relative"
                        >
                          {cell && (
                            <>
                              <div
                                className={`w-4 h-4 rounded-full ring-3 ${ringColor}`}
                              />

                              {cell.tieCount > 0 && (
                                <div className="absolute inset-0 flex items-center justify-center text-gray-900 text-xl font-bold z-10">
                                  {cell.tieCount}
                                </div>
                              )}

                              {cell.tieCount > 0 && (
                                <div className="absolute top-[2px] right-[2px] text-green-500">
                                  <Icon
                                    icon="game-icons:lightning-slashes"
                                    width="22"
                                  />
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      );
                    }
                  }

                  return cells;
                })()}
              </div>
            </div>

            <div className="min-w-[220px]">
              <div className="third-table1 grid grid-cols-[repeat(8,minmax(0,1fr))] grid-rows-3 gap-[1px] bg-gray-400 w-full">
                {Array.from({ length: 3 }).map((_, rowIndex) =>
                  Array.from({ length: 8 }).map((_, colIndex) => (
                    <div
                      key={`${rowIndex}-${colIndex}`}
                      className="w-7 h-7 bg-white border border-gray-300 aspect-square"
                    />
                  ))
                )}
              </div>
              <div className="third-table2 grid grid-cols-[repeat(8,minmax(0,1fr))] grid-rows-3 gap-[1px] bg-gray-400 w-full">
                {Array.from({ length: 3 }).map((_, rowIndex) =>
                  Array.from({ length: 8 }).map((_, colIndex) => (
                    <div
                      key={`${rowIndex}-${colIndex}`}
                      className="w-7 h-7 bg-white border border-gray-300 aspect-square"
                    />
                  ))
                )}
              </div>
            </div>

            <div className="min-w-[220px]">
              <div className="min-w-[220px]">
                <div className="fourth-table1 grid grid-cols-[repeat(8,minmax(0,1fr))] grid-rows-3 gap-[1px] bg-gray-400 w-full">
                  {(() => {
                    const displayCells: React.ReactNode[] = [];
                    const compactResults: SmallRoadCell[] = [];
                    let lastRealIndex: number | null = null;

                    results.forEach((res) => {
                      const keys = res.key.split("|");
                      const isTie = keys.includes("tie");

                      const isBanker =
                        keys.includes("banker") ||
                        keys.includes("supertwoSix") ||
                        keys.includes("superthreeSix");

                      const isPlayer = keys.includes("player");

                      if (isTie) {
                        if (lastRealIndex !== null) {
                          compactResults[lastRealIndex].tieCount++;
                        }
                        return;
                      }

                      compactResults.push({
                        main: isBanker ? "banker" : isPlayer ? "player" : "",
                        tieCount: 0,
                        key: res.key,
                      });

                      lastRealIndex = compactResults.length - 1;
                    });

                    for (let row = 0; row < 3; row++) {
                      for (let col = 0; col < 8; col++) {
                        const index = col * 3 + row;
                        const cell = compactResults[index];

                        if (!cell) {
                          displayCells.push(
                            <div
                              key={`${row}-${col}`}
                              className="w-7 h-7 bg-white border border-gray-300 aspect-square"
                            />
                          );
                          continue;
                        }

                        const ringColor =
                          cell.main === "banker"
                            ? "ring-red-500"
                            : cell.main === "player"
                              ? "ring-blue-500"
                              : "";

                        displayCells.push(
                          <div
                            key={`${row}-${col}`}
                            className="w-7 h-7 bg-white border border-gray-300 aspect-square flex items-center justify-center relative"
                          >
                            <div
                              className={`w-4 h-4 rounded-full ring-3 ${ringColor} ${
                                cell.key === "TEMP" ? "animate-pulse" : ""
                              }`}
                            />

                            {cell.tieCount > 0 && (
                              <>
                                <div className="absolute inset-0 flex items-center justify-center text-gray-900 text-xl font-bold z-10">
                                  {cell.tieCount}
                                </div>
                                <div className="absolute top-[2px] right-[2px] text-green-500">
                                  <Icon
                                    icon="game-icons:lightning-slashes"
                                    width="22"
                                  />
                                </div>
                              </>
                            )}
                          </div>
                        );
                      }
                    }

                    return displayCells;
                  })()}
                </div>
              </div>

              <div className="fourth-table2 grid grid-cols-[repeat(8,minmax(0,1fr))] grid-rows-3 gap-[1px] bg-gray-400 w-full">
                {Array.from({ length: 3 }).map((_, rowIndex) =>
                  Array.from({ length: 8 }).map((_, colIndex) => (
                    <div
                      key={`${rowIndex}-${colIndex}`}
                      className="w-7 h-7 bg-white border border-gray-300 aspect-square"
                    />
                  ))
                )}
              </div>
            </div>

            <div className="min-w-[60px] grid grid-rows-2 bg-[#3a2f1d] text-white text-center p-1 gap-1">
              <div className="flex items-center justify-between border-none">
                <div className="flex flex-cols items-center bg-[#c02d2d] w-15 h-full p-2 gap-1">
                  <div className="w-[30%] text-xs">庄问路</div>
                  <div className="flex flex-col items-center justify-center bg-white h-full rounded-sm p-1">
                    <div className="w-3 h-3 border-2 border-red-600 rounded-full mb-[6px]"></div>
                    <div className="w-3 h-3 bg-red-600 rounded-full mb-[10px]"></div>
                    <div className="w-3 h-[3px] bg-red-600 rotate-135"></div>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between border-none">
                <div className="flex flex-cols items-center bg-[#1d74d4] w-15 h-full p-2 gap-1">
                  <div className="w-[30%] text-xs">闲问路</div>
                  <div className="flex flex-col items-center justify-center bg-white h-full rounded-sm p-1">
                    <div className="w-3 h-3 border-2 border-blue-500 rounded-full mb-[6px]"></div>
                    <div className="w-3 h-3 bg-blue-500 rounded-full mb-[10px]"></div>
                    <div className="w-3 h-[3px] bg-blue-500 rotate-135"></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="w-full bg-[#3a2f1d] text-center">
              <div className="text-white text-2xl">好路提醒</div>
              <div>
                <img src="/images/game.png" alt="game" className="h-12" />
              </div>
              <div>
                <img src="/images/game.png" alt="game" className="h-12" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ResultTable;
