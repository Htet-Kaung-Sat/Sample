import API from "../axios";

export const adminLogin = async (payload: {
  account: string;
  password: string;
  equipment: string;
  browser: string;
  ip_address: string;
}) => {
  const { data } = await API.post("/auth/login", payload);
  return data;
};
