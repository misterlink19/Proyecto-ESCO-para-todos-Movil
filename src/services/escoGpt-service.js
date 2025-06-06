import { API_BASE_URL } from "../config";
import { AuthService } from "./auth-service";

const EscoGptService = {
  // Enviar una consulta GPT
  submitConsulta: async (datosConsulta) => {
    const token = await AuthService.getToken();

    const response = await fetch(`${API_BASE_URL}/submit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify(datosConsulta)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Error al enviar consulta GPT: ${errorText}`);
    }

    return await response.json(); // Devuelve GptApiResponse
  },

  // Obtener historial del usuario
  obtenerHistorico: async () => {
    const token = await AuthService.getToken();

    const response = await fetch(`${API_BASE_URL}/historico`, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Error al obtener historial: ${errorText}`);
    }

    return await response.json(); // Devuelve lista de PeticionGptHistorico
  }
};

export default EscoGptService;