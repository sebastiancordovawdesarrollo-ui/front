import api from "./api";

export const createOrder = async (order) => {

  const res = await api.post("/orders", order);

  return res.data;

};