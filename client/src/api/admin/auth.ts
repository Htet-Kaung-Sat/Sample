import API from "../axios";

export const userLogin = async (payload: {
  account: string;
  password: string;
}) => {
  const { data } = await API.post("/auth/login", payload);
  return data;
};
