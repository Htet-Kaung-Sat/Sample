import API from "../axios";

export const deskLogin = async (payload: {
  account: string;
  password: string;
  desk_no: string;
}) => {
  const { data } = await API.post("/auth/operator_login", payload);
  return data;
};
