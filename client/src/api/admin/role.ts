import { Role, Response } from "@/types";
import API from "../axios";

export const getRoles = async (): Promise<Response> => {
  const { data } = await API.get("/admin/roles");
  return data;
};

export const getRole = async (id: number): Promise<Role> => {
  const { data } = await API.get(`/admin/roles/${id}`);
  return data.data.role;
};