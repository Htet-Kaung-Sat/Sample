import { Response } from "@/types";
import API from "../axios";

export const getGameInfos = async (id: number): Promise<Response> => {
  const { data } = await API.get(`/operator/game_infos/${id}`);
  return data;
};

export const createResult = async (payload: {
  round_id: number;
  result: string;
  game_id: number;
  baccarat_type: string | null;
}) => {
  const { data } = await API.post("/operator/results", payload);
  return data;
};
