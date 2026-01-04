import axios from "axios";
import i18n from "@/i18n";

const isProduction = window.location.protocol === "https:";
let baseURL;
if (isProduction) {
  baseURL = "/api";
} else {
  baseURL = "http://localhost:3001/api";
}

const API = axios.create({
  baseURL,
});

const CHECK_INSTANCE = axios.create({
  baseURL,
});

export const handleGlobalLogout = async () => {
  const stored = localStorage.getItem("loginUser");
  const token = localStorage.getItem("token");
  if (stored && token) {
    try {
      const loginUser = JSON.parse(stored);
      const userId = loginUser.login_id;
      const logoutURL = baseURL;
      await axios.put(
        `${logoutURL}/admin/users/${userId}`,
        { login_flg: false },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (error) {
      console.error("Failed to update login_flg during logout:", error);
    }
  }
  localStorage.clear();
  const path = window.location.pathname;
  if (path.includes("/admin")) {
    i18n.changeLanguage("zh");
    window.location.href = "/admin/login";
  } else if (path.includes("/operator")) {
    window.location.href = "/operator/login";
  } else {
    window.location.href = "/login";
  }
};

API.interceptors.request.use(
  async (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (
      config.url?.includes("/login") ||
      config.url?.includes("/player_login")
    ) {
      return config;
    }
    try {
      const stored = localStorage.getItem("loginUser");
      const loginUser = stored ? JSON.parse(stored) : null;
      const currentPath = window.location.pathname;
      const isAtAdminPage = currentPath.replace(/\/$/, "").endsWith("/admin");
      if (loginUser) {
        if (loginUser.role === "agent") {
          const res = await CHECK_INSTANCE.get(`/admin/users`, {
            params: { account: loginUser.account, totalBalance: true },
            headers: { Authorization: `Bearer ${token}` },
          });
          if (
            res.data.data.users[0]?.state !== "normal" ||
            res.data.data.users[0]?.locking !== "normal"
          ) {
            handleGlobalLogout();
            return Promise.reject("prohibited");
          } else {
            const event = new CustomEvent("balanceUpdate", {
              detail: {
                balance: res.data.data.users[0]?.balance,
                total_balance: res.data.data.users[0]?.total_balance,
                permission: res.data.data.users[0]?.permission,
              },
            });
            window.dispatchEvent(event);
          }
        } else if (loginUser.role === "sub_account") {
          const res1 = await CHECK_INSTANCE.get(`/admin/users`, {
            params: { account: loginUser.login_account },
            headers: { Authorization: `Bearer ${token}` },
          });
          let currentPath = window.location.pathname
            .split("/")
            .filter(Boolean)
            .pop();
          const pathSegments = window.location.pathname
            .split("/")
            .filter(Boolean);
          const adminIndex = pathSegments.indexOf("admin");
          const behindAdmin =
            adminIndex !== -1 ? pathSegments[adminIndex + 1] : null;
          currentPath =
            behindAdmin === "user_management" ? "user_management" : currentPath;
          const permissionString = res1.data.data.users[0]?.permission;
          const isAllowed = permissionString?.split("|").includes(currentPath);
          if (res1.data.data.users[0]?.state !== "online") {
            handleGlobalLogout();
            return Promise.reject("prohibited");
          } else if (!isAllowed && !isAtAdminPage) {
            return Promise.reject("illegal");
          } else {
            const res = await CHECK_INSTANCE.get(`/admin/users`, {
              params: { account: loginUser.account, totalBalance: true },
              headers: { Authorization: `Bearer ${token}` },
            });
            if (
              res.data.data.users[0]?.state !== "normal" ||
              res.data.data.users[0]?.locking !== "normal"
            ) {
              handleGlobalLogout();
              return Promise.reject("prohibited");
            } else {
              const event = new CustomEvent("balanceUpdate", {
                detail: {
                  balance: res.data.data.users[0]?.balance,
                  total_balance: res.data.data.users[0]?.total_balance,
                  permission: res1.data.data.users[0]?.permission,
                },
              });
              window.dispatchEvent(event);
            }
          }
        }
      }
    } catch (err) {
      handleGlobalLogout();
      return Promise.reject(err);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

API.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (
      error.response?.status === 401 &&
      error.response?.data.error === "TOKEN_INVALID"
    ) {
      handleGlobalLogout();
    }
    return Promise.reject(error);
  }
);

export default API;
