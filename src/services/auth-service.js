// src/services/auth-service.js

// Importa API_BASE_URL del archivo de configuración global
import { API_BASE_URL } from "../config";

const TOKEN_KEY = "authToken";
const USER_DATA_KEY = "userData";

const AUTH_ERROR_MESSAGES = {
  REGISTER_GENERIC_ERROR: "authService.registerGenericError",
  LOGIN_GENERIC_ERROR: "authService.loginGenericError",
  LOGIN_UNEXPECTED_RESPONSE: "authService.loginUnexpectedResponse",
};

export const AuthService = {
  // --- Funciones para interactuar con sessionStorage ---
  setToken: (token) => {
    sessionStorage.setItem(TOKEN_KEY, token);
  },

  getToken: () => {
    return sessionStorage.getItem(TOKEN_KEY);
  },

  setUserData: (userData) => {
    sessionStorage.setItem(USER_DATA_KEY, JSON.stringify(userData));
  },

  getUserData: () => {
    const userDataString = sessionStorage.getItem(USER_DATA_KEY);
    return userDataString ? JSON.parse(userDataString) : null;
  },

  clearSession: () => {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_DATA_KEY);
  },

  isLoggedIn: () => {
    return !!sessionStorage.getItem(TOKEN_KEY);
  },

  // --- Funciones para llamar al Backend ---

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
        let errorMessage = AUTH_ERROR_MESSAGES.REGISTER_GENERIC_ERROR; // Mensaje genérico por defecto
        let backendMessage = null;

        try {
          if (contentType && contentType.includes("application/json")) {
            const json = JSON.parse(rawBody);
            backendMessage = json.message || json.error;
          } else {
            backendMessage = rawBody;
          }
        } catch (parseError) {
          // Si falla el parseo, usamos rawBody como fallback o simplemente la clave genérica
          backendMessage = rawBody;
        }

        // Priorizamos el mensaje del backend si está disponible y es adecuado para mostrar
        // De lo contrario, usamos nuestra clave predefinida para la traducción
        throw new Error(backendMessage || errorMessage);
      }

      if (contentType && contentType.includes("application/json")) {
        const userData = JSON.parse(rawBody);
        return userData;
      } else {
        // Si el backend no devuelve JSON para una respuesta exitosa, es un escenario inesperado
        // Esto podría indicar un error en la respuesta de éxito del backend
        throw new Error(AUTH_ERROR_MESSAGES.REGISTER_GENERIC_ERROR);
      }
    } catch (error) {
      console.error("Error al registrar al usuario:", error);
      // Si el mensaje de error ya es una clave de traducción de un lanzamiento anterior, lo relanzamos.
      // De lo contrario, lanzamos una clave de error genérica para el registro.
      if (Object.values(AUTH_ERROR_MESSAGES).includes(error.message)) {
        throw error;
      }
      throw new Error(AUTH_ERROR_MESSAGES.REGISTER_GENERIC_ERROR);
    }
  },
  login: async (email, password) => {
    try {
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
        } catch (parseError) {
          backendMessage = rawBody;
        }

        throw new Error(
          backendMessage || AUTH_ERROR_MESSAGES.LOGIN_GENERIC_ERROR
        );
      }

      if (contentType && contentType.includes("application/json")) {
        const data = JSON.parse(rawBody);
        if (data.token && data.usuario) {
          AuthService.setToken(data.token);
          AuthService.setUserData(data.usuario);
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
