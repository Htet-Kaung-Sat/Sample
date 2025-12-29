import { Response } from "@/types";
import API from "../axios";

export const getResultsByDesk = async (desk_id: number): Promise<Response> => {
  const { data } = await API.get(`/user/results_by_desk/${desk_id}`);
  return data;
};

export const getGameInfos = async (id: number): Promise<Response> => {
  const { data } = await API.get(`/operator/game_infos/${id}`);
  return data;
};

export const createBetResult = async (payload: {
  last_round: number;
  ip_address: string;
  bets: {
    result_id: number;
    amount: number;
  }[];
}) => {
  const { data } = await API.post("/user/bet_results", payload);
  return data;
};

export const updateBetResult = async (payload: {
  last_round: number;
  results: {
    result_id: number;
    win_lose_flg: boolean;
  }[];
}) => {
  const { data } = await API.put("/user/bet_results", payload);
  return data;
};

export const cancelBetResult = async (payload: { last_round: number }) => {
  const { data } = await API.post("/user/cancle_bet_results", payload);
  return data;
};

export const updateBetKey = async (payload: {
  last_round: number;
  result_id: number;
  new_result_id: number;
}) => {
  const { data } = await API.put("/user/bet_keys", payload);
  return data;
};
