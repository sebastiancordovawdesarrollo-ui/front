

import axios from "axios";

const api = axios.create({
  baseURL: `${import.meta.env.VITE_URL_BACKEND}/api`,
   headers: {
    "ngrok-skip-browser-warning": "true"
  }
});

// interceptor para enviar el token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;