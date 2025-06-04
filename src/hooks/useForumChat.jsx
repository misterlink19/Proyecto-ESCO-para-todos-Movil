// src/hooks/useForumChat.jsx
import { useState, useEffect, useCallback } from "react"; // No useRef para el cliente STOMP aquí
import { useTranslation } from "react-i18next";
import useSharedStompClient from "./useWebSocketConnection"; // Importa el hook compartido

const useForumChat = (forumId, jwtToken) => {
  const { t } = useTranslation("foros");
  // Usa el cliente compartido. isConnected y connectionError reflejan el estado de la CONEXIÓN GLOBAL.
  const { stompClient, isConnected, connectionError } = useSharedStompClient(jwtToken);
  
  // Aquí usamos un estado para el chat específico, y las notificaciones también.
  const [forumMessages, setForumMessages] = useState([]);
  const [chatNotifications, setChatNotifications] = useState([]); // Renombrado para evitar conflicto con useNotifications
  const [error, setError] = useState(null); // Para errores específicos del chat

  // El estado `isConnected` del chat reflejará la conexión global
  const [isChatConnected, setIsChatConnected] = useState(false);


  // Efecto para la suscripción a mensajes del foro
  useEffect(() => {
    if (connectionError) {
      setError(connectionError); // Propaga el error de conexión global
      setIsChatConnected(false);
    } else {
      setError(null);
    }

    if (isConnected && stompClient && forumId) {
      setIsChatConnected(true);
      console.log(`[useForumChat] Suscribiendo a /topic/foros/${forumId}`);
      const subscription = stompClient.subscribe(`/topic/foros/${forumId}`, (message) => {
        console.log("Incoming message:", message.body);
        try {
          const msg = JSON.parse(message.body);
          const rawISO = msg.timestamp || new Date().toISOString();
          const dateObj = new Date(rawISO);
          const formattedMsg = {
            username: msg.nombre || msg.username || t("details.chat.unknownUser"),
            content: msg.content || t("details.chat.noContent"),
            timestampRaw: dateObj,
            timestamp: dateObj.toLocaleString("es-ES"),
          };
          setForumMessages((prev) => [...prev, formattedMsg]);

          setChatNotifications((prev) => [
            ...prev,
            {
              text: t("details.chat.new_message_from", {
                username: formattedMsg.username,
              }),
            },
          ]);
        } catch (e) {
          console.error("Error parsing message from STOMP (forum chat):", e);
          // Puedes decidir si setear un error aquí para el chat específico
        }
      });

      // Función de limpieza para desuscribir
      return () => {
        if (subscription) {
          console.log(`[useForumChat] Desuscribiendo de /topic/foros/${forumId}.`);
          subscription.unsubscribe();
        }
        setIsChatConnected(false); // Cuando se desuscribe, el chat específico ya no está "activo"
      };
    } else {
        setIsChatConnected(false); // Si no hay conexión global o forumId
    }
  }, [isConnected, stompClient, forumId, connectionError, t]); // Dependencias

  // Función para enviar mensajes
  const sendMessage = useCallback(
    (content) => {
      if (isConnected && stompClient && content && forumId) { // Usa isConnected del hook compartido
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
    isConnected: isChatConnected, // Retorna el estado de conexión específico del chat
    forumMessages,
    notifications: chatNotifications, // Estas son las notificaciones de nuevos mensajes del foro
    error,
    sendMessage,
  };
};

export default useForumChat;