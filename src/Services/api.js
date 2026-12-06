import axios from "axios";

export const GUEST_TOKEN_KEY = "glamora_guest_token";

const api = axios.create({
  baseURL: "https://verdant-olive-crow-31.hostingersite.com/api",
  headers: {
    Accept: "application/json",
  },
});

export const getAuthHeaders = () => {
  const token = localStorage.getItem("token");

  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const getGuestHeaders = () => {
  const guestToken = localStorage.getItem(GUEST_TOKEN_KEY);

  return guestToken ? { "X-Guest-Token": guestToken } : {};
};

export const saveGuestToken = (guestToken) => {
  if (guestToken) {
    localStorage.setItem(GUEST_TOKEN_KEY, guestToken);
  }
};

// Attach the correct token to every API request.
api.interceptors.request.use((config) => {
  const language = localStorage.getItem("glamora-language") || "en";

  const authHeaders = getAuthHeaders();
  const guestHeaders = getGuestHeaders();

  config.headers = {
    ...config.headers,
    Accept: "application/json",
    "Accept-Language": language,
    ...authHeaders,
    ...(!authHeaders.Authorization ? guestHeaders : {}),
  };

  // Let Axios/browser set the correct Content-Type.
  // This is important for FormData uploads.
  if (config.data instanceof FormData) {
    delete config.headers["Content-Type"];
    delete config.headers["content-type"];
  }

  return config;
});

export default api;
