// src/hooks/useForumChat.jsx
import { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import useSharedStompClient from "./useWebSocketConnection";
import { AuthService } from "../services/auth-service"; // Importar AuthService

/**
 * Hook para manejar chat de foro y notificaciones internas.
 * @param {string|number} forumId - ID del foro al que suscribirse.
 * @param {string} jwtToken - Token JWT para autenticación WebSocket.
 */
const useForumChat = (forumId, jwtToken) => {
  const { t } = useTranslation("foros");
  // Cliente STOMP compartido
  const { stompClient, isConnected, connectionError } = useSharedStompClient(jwtToken);

  // Datos del usuario autenticado (incluye email)
  const userData = AuthService.getUserData();
  const userEmail = userData?.email || null;

  // Estado de mensajes y notificaciones internas
  const [forumMessages, setForumMessages] = useState([]);
  const [chatNotifications, setChatNotifications] = useState([]);
  const [error, setError] = useState(null);
  const [isChatConnected, setIsChatConnected] = useState(false);

  useEffect(() => {
    // Si hay error global de conexión, salimos
    if (connectionError) {
      setError(connectionError);
      setIsChatConnected(false);
      return;
    }
    setError(null); // Limpiamos cualquier error previo

    // Suscribir solo cuando estemos conectados y tengamos forumId
    if (isConnected && stompClient && forumId) {
      setIsChatConnected(true);
      console.log(`[useForumChat] Subscribing to /topic/foros/${forumId}`);

      const subscription = stompClient.subscribe(
        `/topic/foros/${forumId}`,
        (message) => {
          try {
            const msg = JSON.parse(message.body);
            const timestampRaw = msg.timestamp || new Date().toISOString();
            const dateObj = new Date(timestampRaw);

            // Mensaje formateado para mostrar en la UI
            const formattedMsg = {
              username: msg.nombre || msg.username || t("details.chat.unknownUser"),
              content: msg.content || t("details.chat.noContent"),
              timestampRaw: dateObj,
              timestamp: dateObj.toLocaleString("es-ES"),
            };

            // 1) Agregar siempre al array de mensajes del foro
            setForumMessages((prev) => [...prev, formattedMsg]);

            // 2) Solo generar notificación interna si NO fue enviado por mí
            const authorEmail = msg.username; // Asumiendo que 'username' en el mensaje entrante es el email del autor
            if (authorEmail && authorEmail !== userEmail) {
              setChatNotifications((prev) => [
                ...prev,
                {
                  text: t("details.chat.new_message_from", {
                    username: formattedMsg.username,
                  }),
                },
              ]);
            }
          } catch (e) {
            console.error("Error parsing STOMP message in useForumChat:", e);
          }
        }
      );

      // Cleanup al desmontar o cambiar dependencia
      return () => {
        if (subscription) {
          console.log(`[useForumChat] Unsubscribing from /topic/foros/${forumId}`);
          subscription.unsubscribe();
        }
        setIsChatConnected(false);
      };
    } else {
      setIsChatConnected(false);
    }
  }, [isConnected, stompClient, forumId, connectionError, t, userEmail]); // userEmail agregado como dependencia

  /**
   * Publicar un mensaje en el foro.
   * @param {string} content - Contenido del mensaje.
   */
  const sendMessage = useCallback(
    (content) => {
      if (isConnected && stompClient && content && forumId) {
        try {
          stompClient.publish({
            destination: `/app/foros/${forumId}`,
            body: JSON.stringify({ content }),
          });
        } catch (e) {
          console.error("Failed to publish message:", e);
          setError(t("details.chat.error.sendMessageFailed"));
        }
      } else {
        setError(t("details.chat.error.notConnectedOrEmpty"));
      }
    },
    [isConnected, stompClient, forumId, t]
  );

  return {
    isConnected: isChatConnected,
    forumMessages,
    notifications: chatNotifications,
    error,
    sendMessage,
  };
};

export default useForumChat;