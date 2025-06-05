// src/config.js
import { Capacitor } from "@capacitor/core";

const webUrl = import.meta.env.VITE_API_BASE_URL || "";

let API_BASE_URL = webUrl;

// Para Android (real o emulador), sin barra al final:
if (Capacitor.getPlatform() === "android") {
  API_BASE_URL = "https://escor-para-todos.azurewebsites.net";
}

// Para iOS (simulador o real), sin barra al final:
if (Capacitor.getPlatform() === "ios") {
  API_BASE_URL = "https://escor-para-todos.azurewebsites.net";
}

export { API_BASE_URL };
