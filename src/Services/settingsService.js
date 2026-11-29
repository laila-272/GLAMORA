import api from "./api.js";

export const getSettings = async () => {
  const response = await api.get("/settings");
  return response.data;
};
