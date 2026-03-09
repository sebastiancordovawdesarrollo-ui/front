import api from "./api";

export const createProductRequest = async (productData) => {
  const response = await api.post("/products", productData);
  return response.data;
};

export const getProductsRequest = async () => {
  const response = await api.get("/products");
  return response.data;
};

export const removeProductRequest = async (id) => {
  const response = await api.delete(`/products/${id}`);
  return response.data;
};

export const editProductRequest = async (id, data) => {
  const response = await api.put(`/products/${id}`, data);
  return response.data;
};