// src/hooks/useSharedStompClient.jsx
import { useState, useEffect, useRef, useCallback } from "react";
import { Client } from "@stomp/stompjs";
import { API_BASE_URL } from "@/config";
import { useTranslation } from "react-i18next";

const WEBSOCKET_ENDPOINT = API_BASE_URL.replace(/^http/, "ws") + "/ws";

const useSharedStompClient = (jwtToken) => {
  const { t } = useTranslation("foros");
  const stompClient = useRef(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState(null);

  const connect = useCallback(() => {
    if (!jwtToken) {
      setConnectionError(t("connection.error.missingToken")); 
      return;
    }
    // Si ya hay un cliente activo, no intentes conectar de nuevo
    if (stompClient.current && stompClient.current.active) {
      setIsConnected(true);
      setConnectionError(null);
      return;
    }

    const socket = new WebSocket(WEBSOCKET_ENDPOINT);
    stompClient.current = new Client({
      webSocketFactory: () => socket,
      connectHeaders: { Authorization: `Bearer ${jwtToken}` },
      // debug: (str) => console.log("[Shared STOMP] " + str), // Descomentar para depuración
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    stompClient.current.onConnect = () => {
      console.log("🟢 [Shared STOMP] Conectado.");
      setIsConnected(true);
      setConnectionError(null);
    };

    stompClient.current.onStompError = (frame) => {
      console.error("🔴 [Shared STOMP] Error STOMP:", frame);
      setIsConnected(false);
      setConnectionError(t("connection.error.stomp", { message: frame.headers["message"] || frame.body })); // Nueva clave
    };

    stompClient.current.onWebSocketError = (evt) => {
      console.error("🔴 [Shared STOMP] WebSocket error:", evt);
      setIsConnected(false);
      setConnectionError(t("connection.error.websocket")); // Nueva clave
    };

    stompClient.current.onDisconnect = () => {
      console.log("⚪️ [Shared STOMP] Desconectado.");
      setIsConnected(false);
    };

    stompClient.current.activate();
  }, [jwtToken, t]);

  const disconnect = useCallback(() => {
    if (stompClient.current && stompClient.current.active) {
      console.log("⚪️ [Shared STOMP] Deactivando.");
      stompClient.current.deactivate();
      stompClient.current = null; 
    }
  }, []);

  useEffect(() => {
    if (jwtToken) {
      connect();
    }
    // Desconectar al desmontar o cuando el token JWT cambie a nulo
    return () => {
      disconnect();
    };
  }, [jwtToken, connect, disconnect]);

  // Retornar el cliente STOMP y su estado para que otros hooks lo usen
  return { stompClient: stompClient.current, isConnected, connectionError };
};

export default useSharedStompClient;