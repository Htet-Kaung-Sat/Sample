import { Response, User } from "@/types";
import API from "../axios";

export const getUsers = async (filters = {}): Promise<Response> => {
  const params = {
    ...filters,
  };
  const { data } = await API.get("/admin/users", { params });
  return data;
};

export const getUser = async (id: number): Promise<User> => {
  const { data } = await API.get(`/admin/users/${id}`);
  return data.data.user;
};

export const createUser = async (payload: User) => {
  const { data } = await API.post("/admin/users", payload);
  return data;
};

export interface updateUserPayload {
  name?: string;
  account?: string;
  password?: string;
  nick_name?: string;
}
export interface updateUserBalance {
  amount: number;
  status: string;
  remark?: string;
}

export const updateUser = async (id: number, payload: updateUserPayload) => {
  const { data } = await API.put(`/admin/users/${id}`, payload);
  return data;
};

interface GetAgentsParams {
  page: number;
  limit: number;
  account: string;
}
interface ResponseData {
  data: {
    users: User[];
    pagination: {
      total: number;
    };
  };
}
export const getAgents = async ({
  page,
  limit,
  account,
}: GetAgentsParams): Promise<ResponseData> => {
  const { data } = await API.get("/admin/users/user_management/acting", {
    params: { page, limit, account },
  });
  return data;
};

interface GetMembersFilters {
  page?: number;
  limit?: number;
  account?: string;
}
interface MemberResponseData {
  data: {
    users: User[];
    pagination: {
      total: number;
    };
  };
}
export const getMembers = async ({
  page,
  limit,
  account,
}: GetMembersFilters): Promise<MemberResponseData> => {
  const { data } = await API.get("/admin/users/user_management/members", {
    params: { page, limit, account },
  });
  return data;
};

export const getMemberAndUpperAgent = async (
  filters = {}
): Promise<Response> => {
  const params = {
    ...filters,
  };
  const { data } = await API.get("/admin/users/user_management/topup", {
    params,
  });
  return data;
};

export const updateUserBalance = async (
  agentId: number,
  memberId: number,
  payload: updateUserBalance
) => {
  const { data } = await API.put(
    `/admin/users/user_management/topup_update/${agentId}/${memberId}`,
    payload
  );
  return data;
};

export const getUsersForManagement = async (
  filters = {}
): Promise<Response> => {
  const params = {
    ...filters,
  };
  const { data } = await API.get("/admin/users/user_management/users", {
    params,
  });
  return data;
};
