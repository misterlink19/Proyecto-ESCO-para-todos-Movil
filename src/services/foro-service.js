// src/services/foro-service.js

import { API_BASE_URL } from "../config";
import { AuthService } from "./auth-service";

// Definimos un objeto con claves de error que el frontend puede traducir
// Estos son los mensajes por defecto si el backend no proporciona uno mejor.
const FORO_ERROR_MESSAGES = {
  // Errores de carga
  LOAD_FORUMS_GENERIC_ERROR: "forumService.loadForumsGenericError",
  LOAD_FORUM_GENERIC_ERROR: "forumService.loadForumGenericError",
  LOAD_MESSAGES_GENERIC_ERROR: "forumService.loadMessagesGenericError",
  LOAD_SUBSCRIBERS_GENERIC_ERROR: "forumService.loadSubscribersGenericError",

  // Errores de creación
  NO_AUTH_TOKEN: "forumService.noAuthToken",
  CREATE_FORUM_GENERIC_ERROR: "forumService.createForumGenericError",

  // Errores de suscripción y desuscripción
  NO_AUTH_TOKEN_SUBSCRIBE: "forumService.noAuthTokenSubscribe",
  SUBSCRIBE_UNAUTHORIZED: "forumService.subscribeUnauthorized",
  FORUM_NOT_FOUND_SUBSCRIBE: "forumService.forumNotFoundSubscribe",
  SUBSCRIBE_UNKNOWN_ERROR: "forumService.subscribeUnknownError",
  SUBSCRIBE_GENERIC_ERROR: "forumService.subscribeGenericError",
  UNSUBSCRIBE_GENERIC_ERROR: "forumService.unsubscribeGenericError",
  UNSUBSCRIBE_UNKNOWN_ERROR: "forumService.unsubscribeUnknownError", 


};


/**
 * Obtiene todos los foros disponibles.
 * @returns {Promise<Array>} Una promesa que resuelve con una lista de foros.
 * @throws {Error} Si ocurre un error al cargar los foros.
 */
export const getForos = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/foros`);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({})); // Intenta parsear, si falla, objeto vacío
      throw new Error(
        errorData.message || FORO_ERROR_MESSAGES.LOAD_FORUMS_GENERIC_ERROR
      );
    }

    return await response.json(); // Devuelve los datos de los foros
  } catch (error) {
    console.error("Error al cargar los foros:", error);
    // Si el error ya es una instancia de Error con un mensaje clave, lo relanzamos
    // Si no, podemos envolverlo para estandarizar el mensaje
    if (error.message && Object.values(FORO_ERROR_MESSAGES).includes(error.message)) {
      throw error;
    }
    throw new Error(FORO_ERROR_MESSAGES.LOAD_FORUMS_GENERIC_ERROR);
  }
};

/**
 * Obtiene un foro específico por su ID.
 * @param {string} id - El ID del foro.
 * @returns {Promise<Object|null>} Una promesa que resuelve con el foro encontrado o null si no existe.
 * @throws {Error} Si ocurre un error al cargar el foro (distinto de 404).
 */
export const getForo = async (id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/foros/${id}`);

    if (!response.ok) {
      if (response.status === 404) {
        return null; // Devuelve null si no se encuentra el foro
      }
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.message || FORO_ERROR_MESSAGES.LOAD_FORUM_GENERIC_ERROR
      );
    }
    return await response.json(); // Devuelve los datos del foro
  } catch (error) {
    console.error("Error al cargar el foro:", error);
    if (error.message && Object.values(FORO_ERROR_MESSAGES).includes(error.message)) {
      throw error;
    }
    throw new Error(FORO_ERROR_MESSAGES.LOAD_FORUM_GENERIC_ERROR);
  }
};

/**
 * Obtiene todos los mensajes de un foro específico por su ID.
 * @param {string} id - El ID del foro.
 * @returns {Promise<Array>} Una promesa que resuelve con una lista de mensajes.
 * @throws {Error} Si ocurre un error al cargar los mensajes (distinto de 404).
 */
export const getMensajes = async (id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/foros/${id}/mensajes`);

    if (!response.ok) {
      if (response.status === 404) {
        return []; // Devuelve un array vacío si no hay mensajes o el foro no es encontrado
      }
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.message || FORO_ERROR_MESSAGES.LOAD_MESSAGES_GENERIC_ERROR
      );
    }

    return await response.json(); // Devuelve los datos de los mensajes
  } catch (error) {
    console.error("Error al cargar los mensajes:", error);
    if (error.message && Object.values(FORO_ERROR_MESSAGES).includes(error.message)) {
      throw error;
    }
    throw new Error(FORO_ERROR_MESSAGES.LOAD_MESSAGES_GENERIC_ERROR);
  }
};

/**
 * Crea un nuevo foro.
 * @param {Object} foroData - Los datos del foro a crear ({ titulo, descripcion }).
 * @returns {Promise<Object>} Una promesa que resuelve con el foro recién creado.
 * @throws {Error} Si ocurre un error al crear el foro o no hay token de autenticación.
 */
export const createForo = async (foroData) => {
  try {
    const token = AuthService.getToken(); // Obtener el token JWT
    if (!token) {
      throw new Error(FORO_ERROR_MESSAGES.NO_AUTH_TOKEN); // Usamos la clave de error
    }

    const response = await fetch(`${API_BASE_URL}/foros`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}` // Incluir el token JWT
      },
      body: JSON.stringify(foroData), // foroData debe tener { titulo, descripcion }
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || FORO_ERROR_MESSAGES.CREATE_FORUM_GENERIC_ERROR);
    }

    return await response.json();
  } catch (error) {
    console.error("Error al crear el foro:", error);
    if (error.message && Object.values(FORO_ERROR_MESSAGES).includes(error.message)) {
      throw error;
    }
    throw new Error(FORO_ERROR_MESSAGES.CREATE_FORUM_GENERIC_ERROR);
  }
};

/**
 * Suscribe al usuario autenticado a un foro específico.
 * @param {string} foroId - El ID del foro al que suscribirse.
 * @returns {Promise<boolean>} Una promesa que resuelve a `true` si la suscripción fue exitosa.
 * @throws {Error} Si ocurre un error al suscribirse al foro o no hay token de autenticación.
 */
export const subscribeToForo = async (foroId) => {
  const token = AuthService.getToken();
  if (!token) {
    throw new Error(FORO_ERROR_MESSAGES.NO_AUTH_TOKEN_SUBSCRIBE); // Usamos la clave de error
  }

  try {
    const response = await fetch(`${API_BASE_URL}/foros/${foroId}/suscribirse`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({})
    });

    if (!response.ok) {
      let errorMessage = FORO_ERROR_MESSAGES.SUBSCRIBE_UNKNOWN_ERROR; // Mensaje por defecto
      if (response.status === 403) {
        errorMessage = FORO_ERROR_MESSAGES.SUBSCRIBE_UNAUTHORIZED;
      } else if (response.status === 404) {
        errorMessage = FORO_ERROR_MESSAGES.FORUM_NOT_FOUND_SUBSCRIBE;
      } else {
        const errorData = await response.json().catch(() => ({}));
        // Si el backend envía un mensaje específico, lo usamos
        if (errorData.message) {
          errorMessage = errorData.message;
        } else {
          errorMessage = FORO_ERROR_MESSAGES.SUBSCRIBE_GENERIC_ERROR;
        }
      }
      throw new Error(errorMessage);
    }

    return true; // La suscripción fue exitosa
  } catch (error) {
    console.error("Error al intentar suscribirse al foro:", error);
    if (error.message && Object.values(FORO_ERROR_MESSAGES).includes(error.message)) {
      throw error;
    }
    // Si el error original no es una de nuestras claves predefinidas, lo relanzamos con una clave genérica
    throw new Error(FORO_ERROR_MESSAGES.SUBSCRIBE_GENERIC_ERROR);
  }
};


/**
 * Desuscribe al usuario autenticado de un foro específico.
 * @param {string} foroId - El ID del foro del que desuscribirse.
 * @returns {Promise<boolean>} Una promesa que resuelve a `true` si la desuscripción fue exitosa.
 * @throws {Error} Si ocurre un error al desuscribirse del foro o no hay token de autenticación.
 */
export const unsubscribeFromForo = async (foroId) => {
  const token = AuthService.getToken();
  if (!token) {
    throw new Error(FORO_ERROR_MESSAGES.NO_AUTH_TOKEN_SUBSCRIBE);
  }

  try {
    const response = await fetch(`${API_BASE_URL}/foros/${foroId}/suscripcion`, {
      method: 'DELETE', 
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      let errorMessage = FORO_ERROR_MESSAGES.UNSUBSCRIBE_UNKNOWN_ERROR; // Mensaje por defecto
      if (response.status === 403) {
        errorMessage = FORO_ERROR_MESSAGES.SUBSCRIBE_UNAUTHORIZED; // Reutilizamos Unauthorized
      } else if (response.status === 404) {
        errorMessage = FORO_ERROR_MESSAGES.FORUM_NOT_FOUND_SUBSCRIBE; // Reutilizamos Forum Not Found
      } else {
        const errorData = await response.json().catch(() => ({}));
        if (errorData.message) {
          errorMessage = errorData.message;
        } else {
          errorMessage = FORO_ERROR_MESSAGES.UNSUBSCRIBE_GENERIC_ERROR;
        }
      }
      throw new Error(errorMessage);
    }

    return true; // La desuscripción fue exitosa
  } catch (error) {
    console.error("Error al intentar desuscribirse del foro:", error);
    if (error.message && Object.values(FORO_ERROR_MESSAGES).includes(error.message)) {
      throw error;
    }
    throw new Error(FORO_ERROR_MESSAGES.UNSUBSCRIBE_GENERIC_ERROR);
  }
};


/**
 * Obtiene la lista de usuarios suscritos a un foro específico.
 * @param {string} id - El ID del foro.
 * @returns {Promise<Array>} Una promesa que resuelve con una lista de usuarios (cada usuario incluye al menos { email, nombre }).
 * @throws {Error} Si ocurre un error al cargar los suscriptores.
 */
export const getSuscriptores = async (id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/foros/${id}/suscriptores`, {
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.message || FORO_ERROR_MESSAGES.LOAD_SUBSCRIBERS_GENERIC_ERROR
      );
    }

    return await response.json(); // Devuelve array de usuarios { email, nombre, ... }
  } catch (error) {
    console.error("Error al cargar los suscriptores:", error);
    if (error.message && Object.values(FORO_ERROR_MESSAGES).includes(error.message)) {
      throw error;
    }
    throw new Error(FORO_ERROR_MESSAGES.LOAD_SUBSCRIBERS_GENERIC_ERROR);
  }
};