// src/hooks/useForumChat.jsx
import { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import useSharedStompClient from "./useWebSocketConnection";

const useForumChat = (forumId, jwtToken) => {
  const { t } = useTranslation("foros");
  const { stompClient, isConnected, connectionError } = useSharedStompClient(jwtToken);

  const [forumMessages, setForumMessages] = useState([]);
  const [chatNotifications, setChatNotifications] = useState([]);
  const [error, setError] = useState(null);
  const [isChatConnected, setIsChatConnected] = useState(false);

  useEffect(() => {
    if (connectionError) {
      setError(connectionError);
      setIsChatConnected(false);
    } else {
      setError(null);
    }

    if (isConnected && stompClient && forumId) {
      setIsChatConnected(true);
      console.log(`[useForumChat] Suscribiendo a /topic/foros/${forumId}`);
      const subscription = stompClient.subscribe(`/topic/foros/${forumId}`, (message) => {
        console.log("[useForumChat] Mensaje entrante:", message.body);
        try {
          const msg = JSON.parse(message.body);
          const dateObj = new Date(msg.timestamp || new Date().toISOString());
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
          console.error("Error parseando mensaje STOMP (foro):", e);
        }
      });

      return () => {
        if (subscription) {
          console.log(`[useForumChat] Desuscribiendo de /topic/foros/${forumId}`);
          subscription.unsubscribe();
        }
        setIsChatConnected(false);
      };
    } else {
      setIsChatConnected(false);
    }
  }, [isConnected, stompClient, forumId, connectionError, t]);

  const sendMessage = useCallback(
    (content) => {
      console.log("[useForumChat] Intentando enviar mensaje:", content, "al foro", forumId);
      if (isConnected && stompClient && content && forumId) {
        try {
          stompClient.publish({
            destination: `/app/foros/${forumId}`,
            body: JSON.stringify({ content }),
          });
          console.log("[useForumChat] Mensaje publicado OK");
        } catch (e) {
          console.error("[useForumChat] Error al publicar mensaje:", e);
          setError(t("details.chat.error.sendMessageFailed"));
        }
      } else {
        console.log("[useForumChat] No está conectado o contenido vacío:", {
          isConnected,
          stompClient,
          content,
          forumId,
        });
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
