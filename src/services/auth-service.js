// src/services/auth-service.js

import { Preferences } from "@capacitor/preferences";
import { API_BASE_URL } from "../config";

const TOKEN_KEY = "authToken";
const USER_DATA_KEY = "userData";

const AUTH_ERROR_MESSAGES = {
  REGISTER_GENERIC_ERROR: "authService.registerGenericError",
  LOGIN_GENERIC_ERROR: "authService.loginGenericError",
  LOGIN_UNEXPECTED_RESPONSE: "authService.loginUnexpectedResponse",
};

export const AuthService = {
  // --- Funciones usando @capacitor/preferences ---
  setToken: async (token) => {
    try {
      await Preferences.set({ key: TOKEN_KEY, value: token });
    } catch (err) {
      console.error("Error guardando el token en Preferences:", err);
    }
  },

  getToken: async () => {
    try {
      const { value } = await Preferences.get({ key: TOKEN_KEY });
      return value;
    } catch (err) {
      console.error("Error leyendo token desde Preferences:", err);
      return null;
    }
  },

  setUserData: async (userData) => {
    try {
      await Preferences.set({ key: USER_DATA_KEY, value: JSON.stringify(userData) });
    } catch (err) {
      console.error("Error guardando userData en Preferences:", err);
    }
  },

  getUserData: async () => {
    try {
      const { value } = await Preferences.get({ key: USER_DATA_KEY });
      return value ? JSON.parse(value) : null;
    } catch (err) {
      console.error("Error leyendo userData desde Preferences:", err);
      return null;
    }
  },

  clearSession: async () => {
    try {
      await Preferences.remove({ key: TOKEN_KEY });
      await Preferences.remove({ key: USER_DATA_KEY });
    } catch (err) {
      console.error("Error borrando sesión en Preferences:", err);
    }
  },

  isLoggedIn: async () => {
    const token = await AuthService.getToken();
    return !!token;
  },

  // --- Funciones para comunicar con el backend ---
  register: async (user) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user),
      });

      const contentType = response.headers.get("content-type");
      const rawBody = await response.text();

      if (!response.ok) {
        let errorMessage = AUTH_ERROR_MESSAGES.REGISTER_GENERIC_ERROR;
        let backendMessage = null;
        try {
          if (contentType && contentType.includes("application/json")) {
            const json = JSON.parse(rawBody);
            backendMessage = json.message || json.error;
          } else {
            backendMessage = rawBody;
          }
        } catch {
          backendMessage = rawBody;
        }
        throw new Error(backendMessage || errorMessage);
      }

      if (contentType && contentType.includes("application/json")) {
        return JSON.parse(rawBody);
      } else {
        throw new Error(AUTH_ERROR_MESSAGES.REGISTER_GENERIC_ERROR);
      }
    } catch (error) {
      console.error("Error al registrar al usuario:", error);
      if (Object.values(AUTH_ERROR_MESSAGES).includes(error.message)) {
        throw error;
      }
      throw new Error(AUTH_ERROR_MESSAGES.REGISTER_GENERIC_ERROR);
    }
  },

  login: async (email, password) => {
    try {
          console.log("=== DEBUG: auth-service usando URL:", API_BASE_URL);
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const contentType = response.headers.get("content-type");
      const rawBody = await response.text();

      if (!response.ok) {
        let backendMessage = null;
        try {
          if (contentType && contentType.includes("application/json")) {
            const json = JSON.parse(rawBody);
            backendMessage = json.message || json.error;
          } else {
            backendMessage = rawBody;
          }
        } catch {
          backendMessage = rawBody;
        }
        throw new Error(backendMessage || AUTH_ERROR_MESSAGES.LOGIN_GENERIC_ERROR);
      }

      if (contentType && contentType.includes("application/json")) {
        const data = JSON.parse(rawBody);
        if (data.token && data.usuario) {
          // Guardamos token y usuario en Preferences
          await AuthService.setToken(data.token);
          await AuthService.setUserData(data.usuario);
        }
        return data;
      } else {
        throw new Error(AUTH_ERROR_MESSAGES.LOGIN_UNEXPECTED_RESPONSE);
      }
    } catch (error) {
      console.error("Error al iniciar sesión en AuthService:", error);
      throw error;
    }
  },
};
