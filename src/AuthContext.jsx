import { createContext, useContext, useEffect, useState } from "react";
import api, { getToken, removeToken, saveToken } from "./api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => getToken() !== null);

  // After a refresh, ask the server who the saved token belongs to
  useEffect(() => {
    async function loadUser() {
      if (getToken() === null) return;

      try {
        const res = await api.get("/auth/me");
        setUser(res.data);
      } catch (error) {
        if (error.response?.status === 401) removeToken();
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, []);

  function login({ token, user: newUser }) {
    saveToken(token);
    setUser(newUser);
  }

  function logout() {
    removeToken();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
