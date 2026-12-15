import axios from "axios";

const api = axios.create({ baseURL: "https://eventify-backend-og76.onrender.com/api" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Turns any axios error into a message a person can act on.
export const getErrorMessage = (err) => {
  if (!err.response) {
    return "Cannot reach the server. Start the backend (npm run dev in the server folder) and try again.";
  }
  const data = err.response.data;
  if (data && typeof data === "object" && data.message) return data.message;
  // The reply was not from our API (for example, another program is using the port).
  return `The server sent an unexpected reply (status ${err.response.status}). Check that the backend is running on port 5001.`;
};

export default api;
