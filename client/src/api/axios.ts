import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:3001/api",
});

API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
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
      localStorage.clear();
      const path = window.location.pathname;
      if (path.includes("/admin")) {
        window.location.href = "/admin/login";
      } else if (path.includes("/operator")) {
        window.location.href = "/operator/login";
      } else {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default API;
