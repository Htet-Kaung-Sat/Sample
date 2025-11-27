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
