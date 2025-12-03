import API from "../axios";

export const playerLogin = async (payload: {
  account: string;
  password: string;
  equipment: string;
  browser: string;
  ip_address: string;
}) => {
  const { data } = await API.post("/auth/player_login", payload);
  return data;
};
