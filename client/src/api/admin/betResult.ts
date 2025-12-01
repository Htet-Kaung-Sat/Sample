import { CodeLookupData, Response } from "@/types";
import API from "../axios";

export const getBetResultsByUserId = async (
  filters = {}
): Promise<Response> => {
  const params = {
    ...filters,
  };
  const { data } = await API.get(
    "/admin/bet_results/report_mamnagement/by_id",
    { params }
  );
  return data;
};

export const getUserBetResultsbyDate = async (
  filters = {}
): Promise<Response> => {
  const params = {
    ...filters,
  };
  const { data } = await API.get(
    "/admin/bet_results/report_mamnagement/user_bet_results",
    {
      params,
    }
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
    "/admin/bet_results/report_mamnagement/agent_subagent_info",
    {
      params,
    }
  );
  return data;
};

export const getMembersBetsbyDate = async (filters = {}): Promise<Response> => {
  const params = {
    ...filters,
  };
  const { data } = await API.get(
    "/admin/bet_results/report_mamnagement/get_member_bets",
    {
      params,
    }
  );
  return data;
};

export const getCodeLookUpData = async (
  filters = {}
): Promise<CodeLookupData> => {
  const params = {
    ...filters,
  };
  const { data } = await API.get(
    "/admin/bet_results/report_mamnagement/get_code_lookup",
    {
      params,
    }
  );
  return data;
};
