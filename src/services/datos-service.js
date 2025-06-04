// src/services/DatosService.js
import { API_BASE_URL } from '../config'; 
import { AuthService } from "./auth-service";

// Define claves para mensajes de error comunes que pueden ser traducidos en el frontend.
const DATOS_ERROR_MESSAGES = {
    TOKEN_NOT_AVAILABLE: "datosService.tokenNotAvailable",
    FETCH_PROFILE_GENERIC_ERROR: "datosService.fetchProfileGenericError",
    FETCH_PROFILE_UNEXPECTED_RESPONSE: "datosService.fetchProfileUnexpectedResponse",
    FETCH_ALL_USERS_GENERIC_ERROR: "datosService.fetchAllUsersGenericError",
    FETCH_USER_BY_ID_GENERIC_ERROR: "datosService.fetchUserByIdGenericError",
};

export const DatosService = {
    fetchUserProfile: async () => {
        try {
            const token = AuthService.getToken();
            if (!token) {
                throw new Error(DATOS_ERROR_MESSAGES.TOKEN_NOT_AVAILABLE);
            }

            const response = await fetch(`${API_BASE_URL}/datos`, { 
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const contentType = response.headers.get('content-type');
            const rawBody = await response.text();

            if (!response.ok) {
                let errorMessageKey = DATOS_ERROR_MESSAGES.FETCH_PROFILE_GENERIC_ERROR;
                let backendMessage = null;

                try {
                    if (contentType && contentType.includes('application/json')) {
                        const json = JSON.parse(rawBody);
                        backendMessage = json.message || json.error;
                    } else {
                        backendMessage = rawBody;
                    }
                } catch (parseError) {
                    backendMessage = rawBody;
                }
                
                throw new Error(backendMessage || errorMessageKey);
            }

            if (contentType && contentType.includes('application/json')) {
                const userData = JSON.parse(rawBody);
                AuthService.setUserData(userData);
                return userData;
            } else {
                throw new Error(DATOS_ERROR_MESSAGES.FETCH_PROFILE_UNEXPECTED_RESPONSE);
            }

        } catch (error) {
            console.error('Error al recuperar el perfil del usuario:', error);

            if (Object.values(DATOS_ERROR_MESSAGES).includes(error.message)) {
                throw error;
            }
            throw new Error(DATOS_ERROR_MESSAGES.FETCH_PROFILE_GENERIC_ERROR);
        }
    },
    
    fetchAllUsers : async () => {
        try {
            const token = AuthService.getToken();
            if (!token) {
                throw new Error(DATOS_ERROR_MESSAGES.TOKEN_NOT_AVAILABLE);
            }

            const response = await fetch(`${API_BASE_URL}/datos/usuarios`, { 
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || DATOS_ERROR_MESSAGES.FETCH_ALL_USERS_GENERIC_ERROR);
            }
            return response.json();
        } catch (error) {
            console.error('Error al obtener todos los usuarios:', error);
            if (Object.values(DATOS_ERROR_MESSAGES).includes(error.message)) {
                throw error;
            }
            throw new Error(DATOS_ERROR_MESSAGES.FETCH_ALL_USERS_GENERIC_ERROR);
        }
    },
    
    fetchUsuarioPorId: async (id) => {
        try {
            const token = AuthService.getToken();
            if (!token) {
                throw new Error(DATOS_ERROR_MESSAGES.TOKEN_NOT_AVAILABLE);
            }

            const response = await fetch(`${API_BASE_URL}/datos/${id}`, { 
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || DATOS_ERROR_MESSAGES.FETCH_USER_BY_ID_GENERIC_ERROR);
            }
            console.log(response); 
            return response.json();
        } catch (error) {
            console.error('Error al obtener usuario por ID:', error);
            if (Object.values(DATOS_ERROR_MESSAGES).includes(error.message)) {
                throw error;
            }
            throw new Error(DATOS_ERROR_MESSAGES.FETCH_USER_BY_ID_GENERIC_ERROR);
        }
    }
};