import { User, Response } from "@/types";
import API from "../axios";

export const getUsers = async (): Promise<Response> => {
  const { data } = await API.get("/admin/users");
  return data;
};

export const getUser = async (id: number): Promise<User> => {
  const { data } = await API.get(`/admin/users/${id}`);
  return data.data.user;
};

export interface updateUserPayload {
  name: string;
  account: string;
  password?: string;
}

export const updateUser = async (
  id: number,
  payload: updateUserPayload,
) => {
  const { data } = await API.put(`/admin/users/${id}`, payload);
  return data;
};