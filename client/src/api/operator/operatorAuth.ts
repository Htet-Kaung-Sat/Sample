import API from "../axios";

export const operatorLogin = async (payload: {
  account: string;
  password: string;
  equipment: string;
  browser: string;
  ip_address: string;
  desk_no: string;
}) => {
  const { data } = await API.post("/auth/operator_login", payload);
  return data;
};
