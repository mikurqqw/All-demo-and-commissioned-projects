import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000", // Адрес твоего FastAPI
});

export const getMenu = () => api.get("/menu");
export const getTables = () => api.get("/tables");
export const createBooking = (data) => api.post("/bookings", data);

export default api;
