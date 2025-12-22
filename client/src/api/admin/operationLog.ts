import { OperationLogs, Response } from "@/types";
import API from "../axios";

export const getOperationLog = async (filters = {}): Promise<Response> => {
  const params = {
    ...filters,
  };
  const { data } = await API.get("/admin/operation_logs", { params });
  return data;
};

export const createOperationLog = async (payload: OperationLogs) => {
  const { data } = await API.post("/admin/operation_logs/save", payload);
  return data;
};
