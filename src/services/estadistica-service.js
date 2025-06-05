import { API_BASE_URL } from "../config";
import { AuthService } from "./auth-service";

const EstadisticasService = {
  obtenerDashboard: async () => {
    const token = await AuthService.getToken(); 

    const response = await fetch(`${API_BASE_URL}/estadisticas/dashboard`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Error al obtener estadísticas: ${errorText}`);
    }

    return await response.json();
  }
};

export default EstadisticasService;