import { getGameInfos, getNiuniuResultsByTable } from "@/api/operator";
import { useGameContext } from "@/contexts/GameContext";
import { getSocket } from "@/lib/socket";
import { cn } from "@/lib/utils";
import { NiuniuResult, Result, WinCount } from "@/types";
import { formatResultDisplay } from "@/utils/FormatResultDisplay";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CardContent, CardFooter, CardHeader, CardTitle } from "../ui/card";

export type BigRoadCell = {
  main: string;
  tieCount: number;
};

type SmallRoadCell = {
  main: "banker" | "player" | "tiger" | "dragon" | "";
  tieCount: number;
  key: string;
};

export type CommonCardTableProps = {
  results: Result[];
  winCount?: WinCount;
  compact?: boolean;
};
export type NiuNiuTableProps = {
  niuResult: NiuniuResult[];
  winCount?: WinCount;
  compact?: boolean;
};

export interface DeskCardTablesProps {
  desk_name?: string;
  desk_id: number;
  game_type: string;
  compact?: boolean;
  forHome?: boolean;
}

const useTableScroll = (results: Result[]) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const frameId = requestAnimationFrame(() => {
      const { scrollWidth, clientWidth } = el;

      el.scrollTo({
        left: scrollWidth - clientWidth,
        behavior: "smooth",
      });
    });

    return () => cancelAnimationFrame(frameId);
  }, [results]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    let isDown = false;
    let startX: number;
    let scrollLeft: number;

    const handleMouseDown = (e: MouseEvent) => {
      isDown = true;
      el.classList.add("cursor-grabbing");
      startX = e.pageX - el.offsetLeft;
      scrollLeft = el.scrollLeft;
    };

    const stopDragging = () => {
      isDown = false;
      el.classList.remove("cursor-grabbing");
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - el.offsetLeft;
      const walk = (x - startX) * 1.5;
      el.scrollLeft = scrollLeft - walk;
    };

    el.addEventListener("mousedown", handleMouseDown);
    el.addEventListener("mouseleave", stopDragging);
    el.addEventListener("mouseup", stopDragging);
    el.addEventListener("mousemove", handleMouseMove);

    return () => {
      el.removeEventListener("mousedown", handleMouseDown);
      el.removeEventListener("mouseleave", stopDragging);
      el.removeEventListener("mouseup", stopDragging);
      el.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  return scrollRef;
};

const getColorClass = (color: string, type: "bg" | "text" | "border") => {
  const colorMap: Record<string, Record<string, string>> = {
    red: { bg: "bg-red-600", text: "text-red-600", border: "border-red-600" },
    blue: {
      bg: "bg-blue-600",
      text: "text-blue-600",
      border: "border-blue-600",
    },
    green: {
      bg: "bg-green-600",
      text: "text-green-600",
      border: "border-green-600",
    },
  };
  return colorMap[color]?.[type] || "";
};

const FirstTable: React.FC<CommonCardTableProps & { compact?: boolean }> = ({
  results,
  compact,
}) => {
  const scrollRef = useTableScroll(results);
  const minCols = compact ? 6 : 7;
  const dynamicColCount = Math.max(minCols, Math.ceil(results.length / 6));
  const cellSize = compact ? "w-11 h-11" : "w-[30px] h-[30px]";

  return (
    <div
      ref={scrollRef}
      className="overflow-x-auto overflow-y-hidden select-none scrollbar-hide h-full w-full"
    >
      <div
        className="first-table grid gap-[1px] bg-gray-400 w-fit"
        style={{
          gridTemplateColumns: `repeat(${dynamicColCount}, ${
            compact ? "39px" : "30px"
          })`,
          gridTemplateRows: `repeat(6, ${compact ? "39px" : "30px"})`,
        }}
      >
        {Array.from({ length: 6 }).map((_, rowIndex) =>
          Array.from({ length: dynamicColCount }).map((_, colIndex) => {
            const index = colIndex * 6 + rowIndex;
            const result = results[index];
            if (!result)
              return (
                <div
                  key={`${rowIndex}-${colIndex}`}
                  className={cn(cellSize, "bg-white border border-gray-300")}
                />
              );

            const { displayName, color, isBankerPair, isPlayerPair } =
              formatResultDisplay(result);
            return (
              <div
                key={`${rowIndex}-${colIndex}`}
                className={cn(
                  cellSize,
                  "bg-white border border-gray-300 flex items-center justify-center"
                )}
              >
                <div
                  className={cn(
                    "relative flex justify-center items-center rounded-full text-white",
                    getColorClass(color, "bg"),
                    compact ? "w-[80%] h-[80%] text-2xl" : "w-6 h-6 text-sm"
                  )}
                >
                  {isBankerPair && (
                    <div className="absolute bg-red-600 rounded-full w-2 h-2 top-0 left-0 border border-white" />
                  )}
                  {isPlayerPair && (
                    <div className="absolute bg-blue-600 rounded-full w-2 h-2 bottom-0 right-0 border border-white" />
                  )}
                  <span className={compact ? "text-xs" : ""}>
                    {displayName}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

const SecondTable: React.FC<CommonCardTableProps & { compact?: boolean }> = ({
  results,
  compact,
}) => {
  const scrollRef = useTableScroll(results);

  const generateSecondTable = () => {
    const getMainResult = (key: string) => {
      const parts = key.split("|");

      if (parts.includes("banker")) return "banker";

      if (parts.includes("player")) return "player";
      if (parts.includes("tiger")) return "tiger";
      if (parts.includes("dragon")) return "dragon";

      return "";
    };

    const getGroup = (main: string) => {
      if (["banker", "supertwoSix", "superthreeSix"].includes(main))
        return "banker-group";

      return main;
    };
    const getRingColor = (main: string) => {
      switch (main) {
        case "banker":
        case "dragon":
          return "ring-red-500";
        default:
          return "ring-blue-500";
      }
    };

    const grid: Record<string, BigRoadCell> = {};

    let lastPos = { col: 0, row: -1 };

    let prevGroup = "";

    let maxColUsed = 17;

    results.forEach((res) => {
      const key = res.key;

      const isTie = key.split("|").includes("tie");

      const main = getMainResult(key);

      const group = getGroup(main);

      if (isTie) {
        const lastCell = grid[`${lastPos.col}-${lastPos.row}`];

        if (lastCell) lastCell.tieCount++;

        return;
      }

      let nextCol: number;

      let nextRow: number;

      if (group !== prevGroup) {
        let searchCol = 0;

        while (grid[`${searchCol}-0`]) searchCol++;

        nextCol = searchCol;

        nextRow = 0;
      } else {
        const rowBelow = lastPos.row + 1;

        if (rowBelow >= 6 || grid[`${lastPos.col}-${rowBelow}`]) {
          nextCol = lastPos.col + 1;

          nextRow = lastPos.row;
        } else {
          nextCol = lastPos.col;

          nextRow = rowBelow;
        }
      }

      grid[`${nextCol}-${nextRow}`] = { main, tieCount: 0 };

      lastPos = { col: nextCol, row: nextRow };

      prevGroup = group;

      if (nextCol > maxColUsed) maxColUsed = nextCol;
    });

    const colCount = maxColUsed + 2;

    const cells = [];

    const cellSize = compact ? "w-5 h-5" : "w-7.5 h-7.5";

    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < colCount; col++) {
        const cell = grid[`${col}-${row}`];

        const ringColor = getRingColor(cell?.main);

        cells.push(
          <div
            key={`${row}-${col}`}
            className={cn(
              cellSize,

              "bg-white border-b border-r border-gray-300 flex items-center justify-center relative flex-none"
            )}
          >
            {cell && (
              <div className="relative flex items-center justify-center w-full h-full">
                <div
                  className={cn(
                    "rounded-full flex items-center justify-center overflow-hidden",

                    ringColor,

                    compact ? "w-3 h-3 ring-3" : "w-4 h-4 ring-4"
                  )}
                >
                  {cell.tieCount > 0 && (
                    <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
                      <div
                        className={cn(
                          "bg-green-600 absolute rotate-[120deg]",

                          compact ? "w-5 h-[4px]" : "w-8 h-[8px]"
                        )}
                      />

                      <span className="relative text-black z-10 text-lg">
                        {cell.tieCount}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      }
    }

    return { cells, colCount };
  };

  const { cells, colCount } = generateSecondTable();

  return (
    <div
      ref={scrollRef}
      className="w-full h-full overflow-x-auto overflow-y-hidden scrollbar-hide bg-white cursor-grab"
    >
      <div
        className="grid border-t border-l border-gray-300"
        style={{
          gridTemplateColumns: `repeat(${colCount}, ${
            compact ? "20px" : "31px"
          })`,

          gridTemplateRows: `repeat(6, ${compact ? "20px" : "30px"})`,
        }}
      >
        {cells}
      </div>
    </div>
  );
};

const ThirdTable: React.FC<{ compact?: boolean }> = ({ compact }) => {
  const colCount = compact ? 20 : 40;
  const cellSize = compact ? "w-[20px] h-[20px]" : "w-[30px] h-[30px]";
  return (
    <div
      className={cn(
        "flex flex-col w-full h-full bg-white overflow-y-hidden overflow-x-auto scrollbar-hide",
        !compact && "min-w-[220px]"
      )}
    >
      <div
        className="grid border-t border-l border-gray-300 w-fit"
        style={{
          gridTemplateColumns: `repeat(${colCount}, ${
            compact ? "20px" : "30px"
          })`,
          gridTemplateRows: `repeat(3, ${compact ? "20px" : "30px"})`,
        }}
      >
        {Array.from({ length: 3 * colCount }).map((_, i) => (
          <div
            key={i}
            className={cn(
              cellSize,
              "bg-white border-r border-b border-gray-300 flex-none"
            )}
          />
        ))}
      </div>
    </div>
  );
};

const FourthTable: React.FC<CommonCardTableProps & { compact?: boolean }> = ({
  results,
  compact,
}) => {
  const scrollRef = useTableScroll(results);

  const generateFourthTable = () => {
    const getRingColor = (main: string) => {
      if (!main) return null;
      if (main === "banker" || main === "dragon") return "ring-red-600";
      if (main === "player" || main === "tiger") return "ring-blue-600";
      return null;
    };
    const compactResults: SmallRoadCell[] = [];
    let lastRealIndex: number | null = null;
    results.forEach((res) => {
      const keys = res.key.split("|");

      let mainValue: "banker" | "player" | "tiger" | "dragon" | "" = "";

      if (
        keys.includes("banker") ||
        keys.includes("supertwoSix") ||
        keys.includes("superthreeSix")
      ) {
        mainValue = "banker";
      } else if (keys.includes("player")) {
        mainValue = "player";
      } else if (keys.includes("dragon")) {
        mainValue = "dragon";
      } else if (keys.includes("tiger")) {
        mainValue = "tiger";
      }

      if (keys.includes("tie")) {
        if (lastRealIndex !== null) compactResults[lastRealIndex].tieCount++;
        return;
      }

      compactResults.push({
        main: mainValue,
        tieCount: 0,
        key: res.key,
      });
      lastRealIndex = compactResults.length - 1;
    });

    const minCols = compact ? 10 : 10;
    const colCount = Math.max(minCols, Math.ceil(compactResults.length / 3));
    const cellSize = compact ? "w-5 h-5" : "w-7.5 h-7.5";

    const cells = Array.from({ length: 3 }).map((_, rowIndex) =>
      Array.from({ length: colCount }).map((_, colIndex) => {
        const index = colIndex * 3 + rowIndex;
        const cell = compactResults[index];
        if (!cell)
          return (
            <div
              key={`${rowIndex}-${colIndex}`}
              className={cn(
                cellSize,
                "bg-white border-r border-b border-gray-300 flex-none"
              )}
            />
          );

        const ringColor = getRingColor(cell?.main);
        return (
          <div
            key={`${rowIndex}-${colIndex}`}
            className={cn(
              cellSize,
              "bg-white border-r border-b border-gray-300 flex items-center justify-center relative flex-none"
            )}
          >
            <div
              className={cn(
                "rounded-full flex items-center justify-center overflow-hidden",
                ringColor,
                ringColor
                  ? compact
                    ? "w-3 h-3 ring-2"
                    : "w-4 h-4 ring-4"
                  : "w-0 h-0",
                cell.key === "TEMP" ? "animate-pulse" : ""
              )}
            >
              {cell.tieCount > 0 && (
                <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
                  <div
                    className={cn(
                      "bg-green-600 absolute rotate-[115deg]",
                      compact ? "w-5 h-[4px]" : "w-8 h-[8px]"
                    )}
                  />
                  <span className="relative text-black z-10 text-lg">
                    {cell.tieCount}
                  </span>
                </div>
              )}
            </div>
          </div>
        );
      })
    );
    return { cells, colCount };
  };

  const { cells, colCount } = generateFourthTable();

  return (
    <div
      ref={scrollRef}
      className="flex flex-col w-full h-full bg-white overflow-y-hidden overflow-x-auto scrollbar-hide cursor-grab"
    >
      <div
        className="grid border-t border-l border-gray-300 w-fit"
        style={{
          gridTemplateColumns: `repeat(${colCount}, ${
            compact ? "20px" : "31px"
          })`,
          gridTemplateRows: `repeat(3, ${compact ? "20px" : "31px"})`,
        }}
      >
        {cells}
      </div>
    </div>
  );
};

const NiuNiuTable: React.FC<NiuNiuTableProps> = ({
  niuResult,
  winCount,
  compact = false,
}) => {
  const player_rows = ["庄", "闲1", "闲2", "闲3"];
  const headerWidth = compact ? "54px" : "50px";
  const colWidth = compact ? "53px" : "50px";
  const headerTextSize = compact ? "text-2xl" : "text-2xl";

  const circleSize = compact ? "w-10 h-10 text-sm" : "w-10 h-10 text-sm";
  const winTextSize = compact
    ? "text-md bottom-[-2px]"
    : "text-md  bottom-[-2px]";
  const numOfCol = compact ? 17 : 34;
  return (
    <>
      {!compact && (
        <div className="flex flex-col bg-[#01012e] text-white text-center font-bold min-w-[160px]">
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
      )}

      <div className="w-full">
        <div
          className="grid gap-[1px] bg-gray-400 w-full"
          style={{
            gridTemplateColumns: `${headerWidth} repeat(${numOfCol}, ${colWidth})`,
            gridAutoRows: "min-content",
          }}
        >
          {player_rows.map((label, rowIndex) => (
            <React.Fragment key={rowIndex}>
              <div
                className={cn(
                  "flex items-center justify-center bg-white font-bold border border-gray-300 aspect-square",
                  headerTextSize,
                  rowIndex === 0 ? "text-red-500" : "text-cyan-400"
                )}
              >
                {label}
              </div>

              {(() => {
                const currentResults = niuResult?.length
                  ? niuResult.slice(-numOfCol)
                  : [];

                const emptyCount = Math.max(
                  0,
                  numOfCol - currentResults.length
                );
                const filledResults = [
                  ...currentResults,
                  ...Array(emptyCount).fill(null),
                ];

                return filledResults.map((res, colIndex) => {
                  if (!res) {
                    return (
                      <div
                        key={`${rowIndex}-${colIndex}`}
                        className="bg-white border border-gray-300 aspect-square"
                      />
                    );
                  }

                  let value: string | number | null = null;
                  let isWin = false;

                  if (rowIndex === 0) value = res.banker ?? null;
                  if (rowIndex === 1) {
                    value = res.player1 ?? null;
                    isWin = res.player1Win ?? false;
                  }
                  if (rowIndex === 2) {
                    value = res.player2 ?? null;
                    isWin = res.player2Win ?? false;
                  }
                  if (rowIndex === 3) {
                    value = res.player3 ?? null;
                    isWin = res.player3Win ?? false;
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
                            "flex items-center justify-center rounded-full text-white font-bold transition-all",
                            circleSize,
                            circleColor
                          )}
                        >
                          {value}
                        </div>
                      )}

                      {isWin && (
                        <span
                          className={cn(
                            "absolute font-bold text-white-yellow-stroke",
                            winTextSize
                          )}
                        >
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
    </>
  );
};

const StatsDisplay: React.FC<{
  bankerCount: number;
  playerCount: number;
  tieCount: number;
  totalCount: number;
  winCount?: string;
  game: string;
}> = (props) => {
  if (props.game === "LONGHU") {
    return (
      <div className="flex flex-col bg-[#01012e] text-white border-0 text-center font-bold text-xl min-w-[140px] shrink-0">
        <div className="flex items-center justify-between px-2 py-2 border-none">
          <span className="text-red-500">龙</span>
          <span>{props.bankerCount}</span>
        </div>
        <div className="flex items-center justify-between px-2 py-2 border-none">
          <span className="text-sky-300">虎</span>
          <span>{props.playerCount}</span>
        </div>
        <div className="flex items-center justify-between px-2 py-2 border-none">
          <span className="text-green-500">和</span>
          <span>{props.tieCount}</span>
        </div>
        <div className="flex items-center justify-between px-2 py-2 border-none">
          <span>总数</span>
          <span>{props.totalCount}</span>
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-col bg-[#01012e] text-white border-0 text-center font-bold text-xl min-w-[140px] shrink-0">
      <div className="flex items-center justify-between px-2 py-2 border-none">
        <span className="text-red-500">庄</span>
        <span>{props.bankerCount}</span>
      </div>
      <div className="flex items-center justify-between px-2 py-2 border-none">
        <span className="text-sky-300">闲</span>
        <span>{props.playerCount}</span>
      </div>
      <div className="flex items-center justify-between px-2 py-2 border-none">
        <span className="text-green-500">和</span>
        <span>{props.tieCount}</span>
      </div>
      <div className="flex items-center justify-between px-2 py-2 border-none">
        <span>总数</span>
        <span>{props.totalCount}</span>
      </div>
    </div>
  );
};

const CardFooterStats: React.FC<{
  winCount?: WinCount;
  results?: Result[];
  game_type: string;
}> = ({ results, game_type, winCount }) => {
  if (game_type === "NIUNIU") {
    return (
      <div className="flex flex-row  bg-[#01012e] text-white text-center font-bold text-xl w-full">
        <div className="flex items-center gap-2 justify-between px-4 py-2 border-none">
          <span className="text-sky-300 text-2xl">闲1</span>
          <span className="text-white text-xl">{winCount?.player1}</span>
        </div>
        <div className="flex items-center gap-2 justify-between px-4 py-2 border-none">
          <span className="text-sky-300 text-2xl">闲2</span>
          <span className="text-white text-xl">{winCount?.player2}</span>
        </div>
        <div className="flex items-center gap-2 justify-between px-4 py-2 border-none">
          <span className="text-sky-300 text-2xl">闲3</span>
          <span className="text-white text-xl">{winCount?.player3}</span>
        </div>
        <div className="flex items-center gap-2 justify-between px-4 py-2 border-none">
          <span className="text-white text-2xl">总数</span>
          <span className="text-white text-xl">
            {(winCount?.player1 ?? 0) +
              (winCount?.player2 ?? 0) +
              (winCount?.player3 ?? 0)}
          </span>
        </div>
      </div>
    );
  }

  if (game_type === "LONGHU") {
    //for longhu game
    const dragonCount =
      results?.filter((r) => r.key.split("|").includes("dragon")).length || 0;

    const tigerCount =
      results?.filter((r) => r.key.split("|").includes("tiger")).length || 0;

    const longhuTieCount =
      results?.filter((r) => r.key.split("|").includes("tie")).length || 0;

    const longhuTotalCount = dragonCount + tigerCount + longhuTieCount;

    return (
      <div className="flex flex-row bg-[#01012e] text-white text-center font-bold text-xl w-full">
        <div className="flex items-center gap-2 justify-between px-4 py-2 border-none">
          <span className="text-red-500 text-2xl">龙</span>
          <span className="text-white text-xl">{dragonCount}</span>
        </div>
        <div className="flex items-center gap-2 justify-between px-4 py-2 border-none">
          <span className="text-sky-300 text-2xl">虎</span>
          <span className="text-white text-xl">{tigerCount}</span>
        </div>
        <div className="flex items-center gap-2 justify-between px-4 py-2 border-none">
          <span className="text-green-500 text-2xl">和</span>
          <span className="text-white text-xl">{longhuTieCount}</span>
        </div>
        <div className="flex items-center gap-2 justify-between px-4 py-2 border-none">
          <span className="text-white text-2xl">总数</span>
          <span className="text-white text-xl">{longhuTotalCount}</span>
        </div>
      </div>
    );
  }
  //for baccarat game
  const bankerCount =
    results?.filter((r) => r.key.split("|").includes("banker")).length || 0;
  const playerCount =
    results?.filter((r) => r.key.split("|").includes("player")).length || 0;
  const tieCount =
    results?.filter((r) => r.key.split("|").includes("tie")).length || 0;
  const totalCount = bankerCount + playerCount + tieCount;
  return (
    <div className="flex flex-row bg-[#01012e] text-white text-center font-bold text-xl w-full">
      <div className="flex items-center gap-2 justify-between px-4 py-2 border-none">
        <span className="text-red-500 text-2xl">庄</span>
        <span className="text-white text-xl">{bankerCount}</span>
      </div>
      <div className="flex items-center gap-2 justify-between px-4 py-2 border-none">
        <span className="text-sky-300 text-2xl">闲</span>
        <span className="text-white text-xl">{playerCount}</span>
      </div>
      <div className="flex items-center gap-2 justify-between px-4 py-2 border-none">
        <span className="text-green-500 text-2xl">和</span>
        <span className="text-white text-xl">{tieCount}</span>
      </div>
      <div className="flex items-center gap-2 justify-between px-4 py-2 border-none">
        <span className="text-white text-2xl">总数</span>
        <span className="text-white text-xl">{totalCount}</span>
      </div>
    </div>
  );
};

export const DeskCardTables: React.FC<DeskCardTablesProps> = ({
  desk_name,
  game_type,
  desk_id,
  compact,
}) => {
  const [results, setResults] = useState<Result[]>([]);
  const [niuniuResults, setNiuniuResults] = useState<NiuniuResult[]>([]);
  const [winCount, setWinCount] = useState<WinCount>();
  const { triggerRefresh } = useGameContext();
  const [deskTimer, setDeskTimer] = useState(0);
  const [status, setStatus] = useState<string>("active");
  const socket = getSocket();

  useEffect(() => {
    if (!desk_id) return;

    const handleFinishSession = () => {
      triggerRefresh();

      fetchResults();
      if (game_type === "NIUNIU") fetchNiuniuResults();
    };

    socket.on(`desk:${desk_id}:finish-session`, handleFinishSession);

    return () => {
      socket.off(`desk:${desk_id}:finish-session`, handleFinishSession);
    };
  }, [desk_id, game_type]);

  useEffect(() => {
    if (!desk_id) return;

    const timerEvent = `desk:${desk_id}:updateTimer`;
    const statusEvent = `desk:${desk_id}:updateStatus`;

    socket.on(timerEvent, (t: number) => {
      setDeskTimer(t);
    });

    socket.on(statusEvent, (status: string) => {
      setStatus(status);
      if (status === "finished") {
        fetchResults();
        if (game_type === "NIUNIU") fetchNiuniuResults();
      }
    });

    return () => {
      socket.off(timerEvent);
      socket.off(statusEvent);
    };
  }, [desk_id]);

  const statusName = () => {
    if (status === "betting") return deskTimer;
    if (status === "dealing") return "开牌";
    if (status === "finished") return "派彩";
    if (status === "active") return "派彩";
  };

  useEffect(() => {
    fetchResults();
    if (game_type === "NIUNIU") fetchNiuniuResults();
  }, []);

  const fetchResults = async () => {
    if (!desk_id) return;
    try {
      const result = await getGameInfos(desk_id);
      setResults(result.data.results);
      setStatus(result.data.lastRound.status);
    } catch (err) {
      console.error("Failed to fetch results:", err);
    }
  };

  const fetchNiuniuResults = async () => {
    if (!desk_id) return;
    try {
      const result = await getNiuniuResultsByTable(desk_id);
      setNiuniuResults(result.data.niuniuResults || []);
      setWinCount(result.data.winCount || null);
    } catch (err) {
      console.error("Failed to fetch niuniu results:", err);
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

  const dragonCount = results.filter((r) =>
    r.key.split("|").includes("dragon")
  ).length;

  const tigerCount = results.filter((r) =>
    r.key.split("|").includes("tiger")
  ).length;

  const longhuTieCount = results.filter((r) =>
    r.key.split("|").includes("tie")
  ).length;

  const longhuTotalCount = dragonCount + tigerCount + longhuTieCount;

  if (compact) {
    if (game_type === "NIUNIU") {
      return (
        <>
          <CardHeader className="flex flex-row justify-between items-center py-1 px-4">
            <CardTitle className="text-white text-3xl font-bold">
              {desk_name}
            </CardTitle>
            <div className="bg-black text-white text-3xl px-5 py-1 rounded border border-gray-700">
              {statusName()}
            </div>
          </CardHeader>
          <CardContent className="px-4 h-[220px] overflow-hidden">
            <div className="flex w-full h-full bg-white overflow-hidden">
              <NiuNiuTable
                niuResult={niuniuResults}
                compact={compact}
                winCount={winCount}
              />
            </div>
          </CardContent>
          <CardFooter className="py-2 p-0">
            <CardFooterStats winCount={winCount} game_type={game_type} />
          </CardFooter>
        </>
      );
    }
    return (
      <>
        <CardHeader className="flex flex-row justify-between items-center py-1 px-4">
          <CardTitle className="text-white text-3xl font-bold">
            {desk_name}
          </CardTitle>
          <div className="bg-black text-white text-3xl px-5 py-1 rounded border border-gray-700">
            {statusName()}
          </div>
        </CardHeader>
        <CardContent className=" h-[240px] overflow-hidden me-0">
          <div className="flex w-full h-full bg-white overflow-hidden">
            <div className="flex-none overflow-hidden min-w-[20px] max-w-[250px]">
              <FirstTable results={results} compact />
            </div>
            <div className="flex-1 flex flex-col min-w-0">
              <div className="h-70 overflow-hidden border-b border-gray-300">
                <SecondTable results={results} compact />
              </div>
              <div className="h-34 overflow-hidden border-b border-gray-300">
                <ThirdTable compact />
              </div>
              <div className="flex h-35 overflow-hidden">
                <div className="flex-1 border-r border-gray-300 overflow-hidden">
                  <ThirdTable compact />
                </div>
                <div className="flex-1 overflow-hidden">
                  <FourthTable results={results} compact />
                </div>
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter className="py-2 p-0">
          <CardFooterStats results={results} game_type={game_type} />
        </CardFooter>
      </>
    );
  }

  if (game_type === "NIUNIU") {
    return (
      <NiuNiuTable
        niuResult={niuniuResults}
        compact={compact}
        winCount={winCount}
      />
    );
  }
  return (
    <CardContent className="p-0">
      <div className="flex w-full h-[180px] overflow-hidden">
        <div className="flex w-full h-[180px] bg-white border-0 overflow-hidden">
          {game_type === "LONGHU" ? (
            <StatsDisplay
              bankerCount={dragonCount}
              playerCount={tigerCount}
              tieCount={longhuTieCount}
              totalCount={longhuTotalCount}
              game="LONGHU"
            />
          ) : (
            <StatsDisplay
              bankerCount={bankerCount}
              playerCount={playerCount}
              tieCount={tieCount}
              totalCount={totalCount}
              game="BACCARAT"
            />
          )}
          <div className="flex-none min-w-[100px] max-w-[230px] border-r border-gray-300 overflow-hidden">
            <FirstTable results={results} compact={false} />
          </div>
          <div className="flex-none min-w-[165px] max-w-[650px] border-r border-gray-300 overflow-hidden">
            <SecondTable results={results} compact={false} />
          </div>
          <div className="flex-1 flex flex-col overflow-hidden border-r border-gray-300 min-w-59">
            <div className="h-1/2 border-b border-gray-300 overflow-hidden">
              <ThirdTable compact={false} />
            </div>
            <div className="h-1/2 overflow-hidden">
              <ThirdTable compact={false} />
            </div>
          </div>
          <div className="flex-1 flex flex-col overflow-hidden min-w-55">
            <div className="h-1/2 border-b border-gray-300 overflow-hidden">
              <FourthTable results={results} compact={false} />
            </div>
            <div className="h-1/2 overflow-hidden">
              <ThirdTable compact={false} />
            </div>
          </div>
        </div>
        <div className="min-w-[60px] grid grid-rows-2 bg-[#01012e] text-white text-center p-1 gap-1">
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

        <div className="w-[340px] bg-[#01012e] text-center">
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
  );
};
