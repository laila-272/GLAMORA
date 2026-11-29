import api from "./api.js";

export const getPolicies = async () => {
  const response = await api.get("/policies");
  return response.data;
};
