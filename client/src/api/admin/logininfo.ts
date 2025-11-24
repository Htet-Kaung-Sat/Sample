import { LoginInfo, Response } from "@/types";
import API from "../axios";

export const getLoginInfos = async (): Promise<Response> => {
  const { data } = await API.get("/admin/login_infos");
  return data;
};

export const getLoginInfo = async (id: number): Promise<LoginInfo> => {
  const { data } = await API.get(`/admin/login_infos/${id}`);
  return data.data.desk;
};

export const createLoginInfo = async (payload: {
  user_id: number;
  site: string;
}) => {
  const { data } = await API.post("/admin/login_infos", payload);
  return data;
};