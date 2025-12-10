import { Response } from "@/types";
import API from "../axios";

export const getUserRateLimits = async (id: number): Promise<Response> => {
  const { data } = await API.get(`/admin/user_rate_limits/${id}`);
  return data;
};
