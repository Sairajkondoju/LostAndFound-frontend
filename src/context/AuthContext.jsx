import { createContext, useContext, useEffect, useState } from "react";
import client from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("clf-user");
    return raw ? JSON.parse(raw) : null;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem("clf-user", JSON.stringify(user));
    } else {
      localStorage.removeItem("clf-user");
    }
  }, [user]);

  const login = async (payload) => {
    const { data } = await client.post("/auth/login", payload);
    setUser(data);
    return data;
  };

  const register = async (payload) => {
    const { data } = await client.post("/auth/register", payload);
    setUser(data);
    return data;
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
