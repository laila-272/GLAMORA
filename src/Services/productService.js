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

export const getGenders = async () => {
  const { data } = await api.get("/genders");

  if (!Array.isArray(data)) {
    throw new Error("Invalid genders response");
  }

  return data;
};
export const getBrands = async () => {
  const { data } = await api.get("/brands");

  if (!Array.isArray(data)) {
    throw new Error("Invalid brands response");
  }

  return data;
};
export const getProductsByGender = async (genderId) => {
  const { data } = await api.get(`/genders/${genderId}/products`);

  if (!data || !Array.isArray(data.products)) {
    throw new Error("Invalid gender products response");
  }

  return data;
};
