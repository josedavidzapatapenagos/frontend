import api from "./api";
import Cookies from "js-cookie";

export const registerUser = async (data: any) => {
  const res = await api.post("/v1/users/register", data);
  return res.data;
};

export const authenticateUser = async (email: string, password: string) => {
  const res = await api.post("/authenticate", { email, password });
  const token = res.data.access_token;
  const role = res.data.role;

  if (token) {
    Cookies.set("token", token, { expires: 1 });
    Cookies.set("role", role, { expires: 1 });
  }

  return res.data;
};

export const logoutUser = async () => {
  Cookies.remove("token");
  Cookies.remove("role");
  await api.post("/v1/auth/logout", {}, { withCredentials: true });
};
