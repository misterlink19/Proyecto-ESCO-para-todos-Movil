// src/contexts/AuthContext.jsx

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { AuthService } from "../services/auth-service";
import { useTranslation } from "react-i18next";

// 1. Crear el Contexto
const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  const { t } = useTranslation("common");
  if (!context) {
    throw new Error(t("authContext.providerError"));
  }
  return context;
};

// 2. Proveedor
export const AuthProvider = ({ children }) => {
  const { t } = useTranslation("common");
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const initializeAuth = useCallback(async () => {
    setInitialLoading(true);
    try {
      const storedToken = await AuthService.getToken();
      const storedUser = await AuthService.getUserData();

      if (storedToken) {
        setToken(storedToken);
        setIsAuthenticated(true);
        setUser(storedUser || { email: t("authContext.defaultUser") });
      } else {
        await AuthService.clearSession();
        setToken(null);
        setUser(null);
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.error("Error inicializando AuthContext:", error);
      await AuthService.clearSession();
      setToken(null);
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setInitialLoading(false);
    }
  }, [t]);

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  const login = useCallback(async (email, password) => {
    try {
      const response = await AuthService.login(email, password);
      const newToken = await AuthService.getToken();
      const newUserData = await AuthService.getUserData();

      if (newToken && newUserData) {
        setToken(newToken);
        setIsAuthenticated(true);
        setUser(newUserData);
      } else {
        setToken(response.token);
        setIsAuthenticated(true);
        setUser(response.usuario);
        await AuthService.setToken(response.token);
        await AuthService.setUserData(response.usuario);
      }
      return response;
    } catch (error) {
      await AuthService.clearSession();
      setToken(null);
      setUser(null);
      setIsAuthenticated(false);
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    await AuthService.clearSession();
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  const authContextValue = useMemo(() => {
    return {
      user,
      token,
      isAuthenticated,
      loading: initialLoading,
      login,
      logout,
    };
  }, [user, token, isAuthenticated, initialLoading, login, logout]);

  if (initialLoading) {
    return <div>{t("authContext.initialLoadingMessage")}</div>;
  }

  return (
    <AuthContext.Provider value={authContextValue}>
      {children}
    </AuthContext.Provider>
  );
};
