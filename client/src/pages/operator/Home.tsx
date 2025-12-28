import { getDesk } from "@/api/admin/desk";
import { useLoading } from "@/contexts/LoadingContext";
import { useScaleLayout } from "@/hooks/useScaleLayout";
import { Desk } from "@/types";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import Niuniu from "./niuniu";
import BaccaratN from "./baccarat_n";
import BaccaratG from "./baccarat_g";
import BaccaratB from "./baccarat_b";
import Longhu from "./longhu";

export default function Home() {
  const navigate = useNavigate();
  const { setIsLoading } = useLoading();

  const scale = useScaleLayout();

  const desk_id = localStorage.getItem("desk_id");
  const [desk, setDesk] = useState<Desk>();

  useEffect(() => {
    if (!desk_id) {
      navigate("/operator/login");
    }
  }, [desk_id, navigate]);

  useEffect(() => {
    fetchDesk();
  }, []);

  const fetchDesk = async () => {
    if (!desk_id) return;
    try {
      setIsLoading(true);
      const result = await getDesk(Number(desk_id), { include: "game" });
      setDesk(result);
    } catch (error) {
      console.error("Error fetching desk", error);
      toast.error("Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-black flex items-center justify-center">
      <div
        style={{
          width: "1920px",
          height: "1080px",
          transform: `scale(${scale})`,
          transformOrigin: "center center",
        }}
        className="flex flex-col shrink-0 overflow-hidden relative"
      >
        {desk?.game?.type === "NIUNIU" && <Niuniu />}
        {desk?.game?.type === "BACCARAT" && (
          <>
            {desk?.baccarat_type === "N" && <BaccaratN />}
            {desk?.baccarat_type === "G" && <BaccaratG />}
            {desk?.baccarat_type === "B" && <BaccaratB />}
          </>
        )}
        {desk?.game?.type === "LONGHU" && <Longhu />}
      </div>
    </div>
  );
}
