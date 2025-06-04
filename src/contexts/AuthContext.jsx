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

// 2. Crear el Proveedor del Contexto
export const AuthProvider = ({ children }) => {
  const { t } = useTranslation("common"); 
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true); 

  const initializeAuth = useCallback(async () => {
    setInitialLoading(true);
    const storedToken = AuthService.getToken();
    const storedUser = AuthService.getUserData();

    if (storedToken) {
      setToken(storedToken);
      setIsAuthenticated(true);

      setUser(storedUser || { email: t("authContext.defaultUser") }); 
    } else {
      AuthService.clearSession();
      setToken(null);
      setUser(null);
      setIsAuthenticated(false);
    }
    setInitialLoading(false); 
  }, [t]);

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  const login = useCallback(async (email, password) => {
    try {
      const response = await AuthService.login(email, password);
      const newToken = AuthService.getToken();
      const newUserData = AuthService.getUserData();

      if (newToken && newUserData) { 
        setToken(newToken);
        setIsAuthenticated(true);
        setUser(newUserData); 
      } else {
        setToken(response.token);
        setIsAuthenticated(true);
        setUser(response.usuario);
        AuthService.setToken(response.token); 
        AuthService.setUserData(response.usuario); 
      }

      return response;
    } catch (error) {
      AuthService.clearSession(); 
      setToken(null);
      setUser(null);
      setIsAuthenticated(false);
      throw error; 
    } 
  }, []); 
  const logout = useCallback(() => {
    AuthService.clearSession();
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