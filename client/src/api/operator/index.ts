import { Response } from "@/types";
import API from "../axios";

export const getGameInfos = async (id: number): Promise<Response> => {
  const { data } = await API.get(`/operator/game_infos/${id}`);
  return data;
};

export const getNiuniuResultsByTable = async (
  desk_id: number
): Promise<Response> => {
  const { data } = await API.get(`/operator/niuniu_results/${desk_id}`);
  return data;
};

export const createResult = async (payload: {
  round_id: number;
  result: string;
  game_id: number;
  baccarat_type: string | null;
  niu_value?: {
    banker: number;
    player1: number;
    player2: number;
    player3: number;
  };
}) => {
  const { data } = await API.post("/operator/results", payload);
  return data;
};

export const createNiuniuResult = async (payload: {
  round_id: number;
  banker_cards: string[];
  banker_niu_value: number;
  banker_multiplier: number;
  players: {
    position: "player1" | "player2" | "player3";
    cards: string[];
    niu_value: number;
    result: "win" | "lose";
    multiplier: number;
  }[];
}): Promise<Response> => {
  const { data } = await API.post("/operator/niuniu_results", payload);
  return data;
};

export const updateGameRound = async (
  id: number,
  payload: {
    status: string;
  }
) => {
  const { data } = await API.put(`/user/game_rounds/${id}`, payload);
  return data;
};

export const finishGameSession = async (desk_id: number): Promise<Response> => {
  const { data } = await API.post(`/operator/finish_game_session/${desk_id}`);
  return data;
};

export const invalidGame = async (payload: {
  round_id: number;
}): Promise<Response> => {
  const { data } = await API.post("/operator/invalid_game", payload);
  return data;
};
