// src/hooks/useNotifications.jsx
import { useState, useEffect, useRef, useCallback } from "react";
import { Client } from "@stomp/stompjs";
import { API_BASE_URL } from "@/config";
import { useTranslation } from "react-i18next";
import useSharedStompClient from "./useWebSocketConnection"; 

const WEBSOCKET_ENDPOINT = API_BASE_URL.replace(/^http/, "ws") + "/ws";

const useNotifications = (jwtToken) => {
  const { t } = useTranslation("foros");
  // Usa el cliente compartido para la conexión
  const { stompClient, isConnected: isSharedConnected, connectionError: sharedConnectionError } = useSharedStompClient(jwtToken);

  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState(null);

  // Limpia todas las notificaciones
  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  useEffect(() => {
    // Propaga el error de conexión global si existe
    if (sharedConnectionError) {
      setError(sharedConnectionError);
    } else {
      setError(null);
    }

    // Si el cliente compartido está conectado y disponible
    if (isSharedConnected && stompClient) {
      console.log("[useNotifications] Conectado a STOMP y listo para suscribir.");
      const subscription = stompClient.subscribe("/user/queue/notifications", (frame) => {
        console.log("[useNotifications] Llega frame /user/queue/notifications:", frame.body); 
        try {
          const body = JSON.parse(frame.body);
          const texto = body.texto || body.text || t("notifications.noText");
          const foroId = body.foroId; // 

          setNotifications((prev) => [
            ...prev,
            { text: texto, raw: body, forumId: foroId }, 
          ]);
        } catch (e) {
          console.error("Error parseando notificación:", e); 
        }
      });

      // Función de limpieza para desuscribir
      return () => {
        if (subscription) {
          console.log("[useNotifications] Desuscribiendo de /user/queue/notifications."); 
          subscription.unsubscribe();
        }
      };
    }
  }, [isSharedConnected, stompClient, sharedConnectionError, t]); 



  return { notifications, error, clearNotifications };
};

export default useNotifications;