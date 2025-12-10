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

export const getUpperLevelAgentRangeLimit = async (
  creator_account?: string,
  filters = {}
): Promise<Response> => {
  if (!creator_account) throw new Error("creator_account is required");
  const params = { ...filters };
  const { data } = await API.get(
    `/admin/bets/upper_level_range_limit/${creator_account}`,
    { params }
  );
  return data;
};
