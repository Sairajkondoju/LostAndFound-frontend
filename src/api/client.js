import axios from "axios";

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api"
});

client.interceptors.request.use((config) => {
  const rawUser = localStorage.getItem("clf-user");
  if (rawUser) {
    const user = JSON.parse(rawUser);
    if (user?.userId) {
      config.headers["X-User-Id"] = String(user.userId);
    }
  }
  return config;
});

export default client;
