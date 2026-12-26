import axios from "axios";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? "http://localhost:8000" : "https://shoping-website-81cl.onrender.com");

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

const sessionKey = "store.admin.session";
export const getAdminToken = () => sessionStorage.getItem(sessionKey);
export function setAdminToken(token) {
  if (token) sessionStorage.setItem(sessionKey, token);
  else sessionStorage.removeItem(sessionKey);
}

apiClient.interceptors.request.use(config => {
  const url = new URL(config.url, new URL(config.baseURL, location.origin));
  const token = getAdminToken();
  if (token && url.origin === new URL(API_BASE_URL, location.origin).origin &&
      /^\/api\/(admin|product|manage|features)\//.test(url.pathname) &&
      url.pathname !== "/api/manage/login") {
    config.headers.set("X-Admin-Session", token);
  }
  return config;
});
apiClient.interceptors.response.use(response => response, error => {
  const sent = error.config?.headers?.get("X-Admin-Session");
  if (sent && sent === getAdminToken() && error.response?.status === 401) {
    setAdminToken(null);
    window.dispatchEvent(new Event("admin-session-ended"));
  }
  return Promise.reject(error);
});

export default apiClient;
