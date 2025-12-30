import { GameProvider } from "@/contexts/GameContext";
import { Outlet } from "react-router-dom";

const Main = () => {
  return (
    <GameProvider>
      <div>
        <main>
          <Outlet />
        </main>
      </div>
    </GameProvider>
  );
};

export default Main;
