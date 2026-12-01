import api from "./api";

export const getProducts = async () => {
  const { data } = await api.get("/products");

  if (!Array.isArray(data)) {
    throw new Error("Invalid products response");
  }

  return data;
};

export const searchProducts = async (query) => {
  const { data } = await api.get("/products", {
    params: { search: query },
  });

  if (!Array.isArray(data)) {
    throw new Error("Invalid search response");
  }

  return data;
};
