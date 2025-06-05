// src/hooks/useSharedStompClient.jsx
import { useState, useEffect, useRef, useCallback } from "react";
import { Client } from "@stomp/stompjs";
import { API_BASE_URL } from "@/config";
import { useTranslation } from "react-i18next";

/**
 * Este hook crea un único cliente STOMP/WebSocket compartido para todo el frontend.
 * Se conecta a `${WSS_PREFIX}://${host}/ws` si la API está en HTTPS,
 * o a `${WS_PREFIX}://${host}/ws` si la API está en HTTP.
 */
const useSharedStompClient = (jwtToken) => {
  const { t } = useTranslation("foros");
  const stompClient = useRef(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState(null);

  // Definimos correctamente el endpoint WS/WSS
  // Si API_BASE_URL arranca con "https://", usamos "wss://"
  // si arranca con "http://", usamos "ws://"
  const WEBSOCKET_ENDPOINT = (() => {
    if (API_BASE_URL.startsWith("https://")) {
      return "wss://" + API_BASE_URL.slice("https://".length) + "/ws";
    }
    if (API_BASE_URL.startsWith("http://")) {
      return "ws://" + API_BASE_URL.slice("http://".length) + "/ws";
    }
    // Como fallback, si el valor inyectado por VITE_API_BASE_URL no trae esquema,
    // asumimos wss sobre el host que venga.
    return "wss://" + API_BASE_URL + "/ws";
  })();

  const connect = useCallback(() => {
    if (!jwtToken) {
      setConnectionError(t("connection.error.missingToken"));
      return;
    }
    // Si ya hay cliente activo, no reconectamos
    if (stompClient.current && stompClient.current.active) {
      setIsConnected(true);
      setConnectionError(null);
      return;
    }

    console.log("[Shared STOMP] Intentando conectar a:", WEBSOCKET_ENDPOINT);

    // Creamos la conexión WebSocket + STOMP
    const socket = new WebSocket(WEBSOCKET_ENDPOINT);
    stompClient.current = new Client({
      webSocketFactory: () => socket,
      connectHeaders: { Authorization: `Bearer ${jwtToken}` },
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    stompClient.current.onConnect = () => {
      console.log("🟢 [Shared STOMP] Conectado a", WEBSOCKET_ENDPOINT);
      setIsConnected(true);
      setConnectionError(null);
    };

    stompClient.current.onStompError = (frame) => {
      console.error("🔴 [Shared STOMP] Error STOMP:", frame);
      setIsConnected(false);
      setConnectionError(
        t("connection.error.stomp", {
          message: frame.headers["message"] || frame.body,
        })
      );
    };

    stompClient.current.onWebSocketError = (evt) => {
      console.error("🔴 [Shared STOMP] WebSocket error:", evt);
      setIsConnected(false);
      setConnectionError(t("connection.error.websocket"));
    };

    stompClient.current.onDisconnect = () => {
      console.log("⚪️ [Shared STOMP] Desconectado.");
      setIsConnected(false);
    };

    stompClient.current.activate();
  }, [jwtToken, t, WEBSOCKET_ENDPOINT]);

  const disconnect = useCallback(() => {
    if (stompClient.current && stompClient.current.active) {
      console.log("⚪️ [Shared STOMP] Deactivando.");
      stompClient.current.deactivate();
      stompClient.current = null;
      setIsConnected(false);
    }
  }, []);

  useEffect(() => {
    if (jwtToken) {
      connect();
    }
    return () => {
      disconnect();
    };
  }, [jwtToken, connect, disconnect]);

  return { stompClient: stompClient.current, isConnected, connectionError };
};

export default useSharedStompClient;
