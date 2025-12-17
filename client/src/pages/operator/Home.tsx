import { getDesk } from "@/api/admin/desk";
import { useLoading } from "@/contexts/LoadingContext";
import { Desk } from "@/types";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import BaccaratN from "./baccarat_n";
import BaccaratG from "./baccarat_g";
import BaccaratB from "./baccarat_b";

export default function Home() {
  const navigate = useNavigate();
  const { setIsLoading } = useLoading();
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
    <div className="flex flex-col h-screen ">
      {desk?.game?.type === "BACCARAT" && (
        <>
          {desk?.baccarat_type === "N" && <BaccaratN />}
          {desk?.baccarat_type === "G" && <BaccaratG />}
          {desk?.baccarat_type === "B" && <BaccaratB />}
        </>
      )}
    </div>
  );
}
