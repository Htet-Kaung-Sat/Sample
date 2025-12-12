import { Response, UserRateLimit } from "@/types";
import API from "../axios";

export const getUserRateLimits = async (id: number): Promise<Response> => {
  const { data } = await API.get(`/admin/user_rate_limits/${id}`);
  return data;
};

export const saveUserRateLimits = async (payload: UserRateLimit) => {
  const { data } = await API.post("/admin/user_rate_limits/save", payload);
  return data;
};
