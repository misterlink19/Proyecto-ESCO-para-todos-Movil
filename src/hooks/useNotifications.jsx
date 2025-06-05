import { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import useSharedStompClient from "./useWebSocketConnection";


const useNotifications = (jwtToken) => {
  const { t } = useTranslation("foros");
  // Usa el cliente compartido para la conexión y sus estados
  const {
    stompClient,
    isConnected: isSharedConnected, // indica si la conexión global está 'activa' según useWebSocketConnection
    connectionError: sharedConnectionError
  } = useSharedStompClient(jwtToken);

  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState(null);

  // Función para limpiar todas las notificaciones
  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  useEffect(() => {
    // Primero, manejar y propagar cualquier error de conexión global.
    // Si hay un error, no intentamos suscribirnos.
    if (sharedConnectionError) {
      setError(sharedConnectionError);
      return; // Salir temprano si hay un error global
    }
    setError(null); // Limpiar errores previos si la conexión ahora está bien

    let subscription = null; // Variable para almacenar la suscripción

    // CRÍTICO: Solo intentar suscribirse si:
    // 1. stompClient existe (no es nulo/indefinido)
    // 2. isSharedConnected es true (la bandera global de conexión del hook compartido)
    // 3. stompClient.connected es true (el estado interno definitivo de la librería STOMPjs)
    if (stompClient && isSharedConnected && stompClient.connected) {
      console.log("[useNotifications] Conectado a STOMP y listo para suscribir a notificaciones de usuario.");
      
      // Intentar suscribirse al tema de notificaciones del usuario
      try {
        subscription = stompClient.subscribe("/user/queue/notifications", (frame) => {
          console.log("[useNotifications] Llega notificación /user/queue/notifications:", frame.body);
          try {
            const body = JSON.parse(frame.body);
            const texto = body.texto || body.text || t("notifications.noText");
            const foroId = body.foroId;

            setNotifications((prev) => [
              ...prev,
              { text: texto, raw: body, forumId: foroId },
            ]);
          } catch (e) {
            console.error("Error parseando notificación:", e);
          }
        });
      } catch (subError) {
          // Capturar errores específicos si la suscripción falla por alguna razón inesperada
          console.error("[useNotifications] Error al intentar suscribirse:", subError);
          setError(t("notifications.error.stomp", { message: subError.message }));
      }
    } else {
        // Log para depuración cuando no se puede suscribir
        console.log(
          "[useNotifications] No se puede suscribir a notificaciones. " +
          `STOMP Client: ${stompClient ? "existente" : "no existe"}. ` +
          `Globalmente Conectado: ${isSharedConnected}. ` +
          `STOMP Client Conectado Internamente: ${stompClient?.connected}`
        );
    }

    // Función de limpieza del useEffect: se ejecuta al desmontar o al cambiar dependencias
    return () => {
      // Solo intentar desuscribirse si la suscripción existe y el cliente STOMP está activo.
      // Esto previene errores si el cliente ya se ha desconectado o no existe.
      if (subscription && stompClient && stompClient.connected) {
        console.log("[useNotifications] Desuscribiendo de /user/queue/notifications.");
        subscription.unsubscribe();
      } else if (subscription) {
          // Si la suscripción existía pero el cliente ya no está conectado,
          // no podemos llamar a unsubscribe, pero es bueno saberlo.
          console.warn("[useNotifications] Intento de desuscripción fallido (cliente no conectado o nulo).");
      }
    };
  }, [isSharedConnected, stompClient, sharedConnectionError, t]);

  return { notifications, error, clearNotifications };
};

export default useNotifications;
