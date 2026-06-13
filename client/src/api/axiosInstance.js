import axios from "axios";

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1",
});

let refreshPromise = null;

axiosInstance.interceptors.request.use((config) => {
  const accessToken = localStorage.getItem("tb_access_token");

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status !== 401 || originalRequest?._retry) {
      return Promise.reject(error);
    }

    const refreshToken = localStorage.getItem("tb_refresh_token");
    if (!refreshToken) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    refreshPromise =
      refreshPromise ||
      axios.post(`${import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1"}/auth/refresh`, {
        refreshToken,
      });

    try {
      const { data } = await refreshPromise;
      localStorage.setItem("tb_access_token", data.tokens.accessToken);
      originalRequest.headers.Authorization = `Bearer ${data.tokens.accessToken}`;
      return axiosInstance(originalRequest);
    } finally {
      refreshPromise = null;
    }
  },
);

export default axiosInstance;
