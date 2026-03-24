import api from "./api";

export const getUserByIdRequest = async (id) => {
  const response = await api.get(`/profile?t=${Date.now()}`);
  return response.data;
};

export const updateProfileRequest = async (
  userData,
  onUploadProgress,
) => {
  const response = await api.put(`/profile`, userData, {
    onUploadProgress,
  });
  return response.data;
};

export const deleteProfileImageRequest = async (userId) => {
  const response = await api.delete(`/profile/image`);
  return response.data;
};

