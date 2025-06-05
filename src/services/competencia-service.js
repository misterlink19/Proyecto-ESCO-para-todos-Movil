// src/services/CompetenciaService.js
import { API_BASE_URL } from '../config'; 
import { AuthService } from "./auth-service";

export const CompetenciaService = {
  async obtenerTodas() {
    const response = await fetch(`${API_BASE_URL}/competencias`);
    if (!response.ok) {
      throw new Error("Error al obtener competencias");
    }
    return response.json();
  },

  asignarCompetencias: async (idsCompetencias) => {
    const token = await AuthService.getToken(); // ← AHORA await
    if (!token) {
      throw new Error("No tienes permiso de asignar competencias"); 
    }

    const response = await fetch(`${API_BASE_URL}/competencias/asignar`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}` // ya es string
      },
      body: JSON.stringify(idsCompetencias)
    });

    console.log(response);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Error al asignar competencias: ${errorText}`);
    }

    return true;
  },
};
