import { Response } from "@/types";
import API from "../axios";

export const getBetLimitRange = async (
  id: number,
  filters = {}
): Promise<Response> => {
  const params = { ...filters };
  const { data } = await API.get(`/admin/bets/bet_limit/${id}`, { params });
  return data;
};
