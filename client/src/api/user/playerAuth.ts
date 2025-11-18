import API from "../axios";

export const playerLogin = async (payload: {
  username: string;
  password: string;
}) => {
  const { data } = await API.post("/player_login", payload);
  return data;
};
