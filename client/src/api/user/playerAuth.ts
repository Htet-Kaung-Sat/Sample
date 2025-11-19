import API from "../axios";

export const playerLogin = async (payload: {
  account: string;
  password: string;
}) => {
  const { data } = await API.post("/auth/login", payload);
  return data;
};
