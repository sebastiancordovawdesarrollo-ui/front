import api from "./api";

export const createProductRequest = async (productData, onUploadProgress) => {
  const response = await api.post("/products", productData,{
  onUploadProgress
  });
  return response.data;
};

export const getProductsRequest = async () => {
  const response = await api.get("/products");
  return response.data;
};

export const getProductByIdRequest = async (id) => {
  const response = await api.get(`/products/${id}`);
  return response.data;
};

export const updateProductRequest = async (id, productData, onUploadProgress) => {
  const response = await api.put(`/products/${id}`, productData, {
    onUploadProgress
  });
  return response.data;
};

export const deleteProductImageRequest = async (productId, imageId) => {
  const response = await api.delete(`/products/${productId}/images/${imageId}`);
  return response.data;
};

export const removeProductRequest = async (id) => {
  const response = await api.delete(`/products/${id}`);
  return response.data;
};

export const soldOutProductRequest = async (id) => {
  const response = await api.patch(`/products/${id}/sold-out`);
  return response.data;
};

export const editProductRequest = async (id, data) => {
  const response = await api.put(`/products/${id}`, data);
  return response.data;
};