import { Response } from "@/types";
import API from "../axios";

export const getBetResultsByUserId = async (
  filters = {}
): Promise<Response> => {
  const params = {
    ...filters,
  };
  const { data } = await API.get("/admin/bet_results/by_id", { params });
  return data;
};

export const getUserBetResultsbyDate = async (
  filters = {}
): Promise<Response> => {
  const params = {
    ...filters,
  };
  const { data } = await API.get(
    "/admin/bet_results/user_bet_results_by_date",
    { params }
  );
  return data;
};

export const getAgentsAndSubAgentbyDate = async (
  filters = {}
): Promise<Response> => {
  const params = {
    ...filters,
  };
  const { data } = await API.get(
    "/admin/bet_results/agent_subagent_info_by_date",
    { params }
  );
  return data;
};

export const getMembersBetsbyDate = async (filters = {}): Promise<Response> => {
  const params = {
    ...filters,
  };
  const { data } = await API.get("/admin/bet_results/get_member_bets", {
    params,
  });
  return data;
};
