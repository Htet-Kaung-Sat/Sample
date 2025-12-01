import { GameRound, User } from "@/types";
import React, { createContext, useContext, useState } from "react";

interface GameContextType {
  status: string | null;
  setStatus: (status: string) => void;
  betBalance: number;
  setBetBalance: (betBalance: number) => void;
  player: User | null;
  setPlayer: (player: User) => void;
  lastRound: GameRound | null;
  setLastRound: (lastRound: GameRound) => void;
  refreshKey: number;
  triggerRefresh: () => void;
}

const GameContext = createContext<GameContextType>({
  status: "acctive",
  setStatus: () => {},
  betBalance: 0,
  setBetBalance: () => {},
  player: null,
  setPlayer: () => {},
  lastRound: null,
  setLastRound: () => {},
  refreshKey: 0,
  triggerRefresh: () => {},
});

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [status, setStatus] = useState<string>("acctive");
  const [betBalance, setBetBalance] = useState<number>(0);
  const [player, setPlayer] = useState<User | null>(null);
  const [lastRound, setLastRound] = useState<GameRound | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const triggerRefresh = () => setRefreshKey((prev) => prev + 1);

  return (
    <GameContext.Provider
      value={{
        status,
        setStatus,
        betBalance,
        setBetBalance,
        player,
        setPlayer,
        lastRound,
        setLastRound,
        refreshKey,
        triggerRefresh,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export const useGameContext = () => useContext(GameContext);
