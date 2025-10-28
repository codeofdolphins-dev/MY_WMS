// lib/api.ts
import axios, { AxiosInstance, AxiosRequestConfig } from "axios";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api";

const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

/**
 * Token handling for client-side.
 * If your backend uses HTTP-only cookies for auth, you don't need to manually
 * attach tokens from localStorage and you can rely on `withCredentials: true`.
 * Below example shows attaching token from localStorage if you store access tokens there.
 */
api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const user: any = localStorage.getItem("wms_user");
      if (user) {
        const parsedUser = JSON.parse(user);
        const token = parsedUser.token;
        config.headers = config.headers ?? {};
        config.headers.Authorization = `Bearer ${token}`;
        config.headers['x-tenant-id'] = parsedUser.tenant;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// --- Refresh token logic to avoid multiple parallel refresh calls ---
let isRefreshing = false;
let subscribers: ((token: string) => void)[] = [];

function onRefreshed(token: string) {
  subscribers.forEach((cb) => cb(token));
  subscribers = [];
}
function addSubscriber(cb: (token: string) => void) {
  subscribers.push(cb);
}

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config;
    if (!originalRequest) return Promise.reject(error);

    // Only for 401 responses
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // queue request until token refreshed
        return new Promise((resolve, reject) => {
          addSubscriber((token: string) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(api(originalRequest));
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = localStorage.getItem("refresh_token");
        const refreshResponse = await axios.post(
          `${BASE_URL}/auth/refresh`,
          { refresh_token: refreshToken },
          { withCredentials: true }
        );

        const newAccessToken = refreshResponse.data?.access_token;
        if (newAccessToken) {
          localStorage.setItem("access_token", newAccessToken);
          api.defaults.headers.common.Authorization = `Bearer ${newAccessToken}`;
          onRefreshed(newAccessToken);
        }
        return api(originalRequest);
      } catch (err) {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        if (typeof window !== "undefined") window.location.href = "/login";
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// Small typed wrappers
export async function apiGet<T = any>(
  url: string,
  config?: AxiosRequestConfig
) {
  const res = await api.get<T>(url, config);
  return res.data;
}
export async function apiPost<T = any, B = any>(
  url: string,
  body?: B,
  config?: AxiosRequestConfig
) {
  const res = await api.post<T>(url, body, config);
  return res.data;
}
export async function apiPut<T = any, B = any>(
  url: string,
  body?: B,
  config?: AxiosRequestConfig
) {
  const res = await api.put<T>(url, body, config);
  return res.data;
}
export async function apiDelete<T = any>(
  url: string,
  config?: AxiosRequestConfig
) {
  const res = await api.delete<T>(url, config);
  return res.data;
}

export default api;
