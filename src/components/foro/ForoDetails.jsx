// src/components/foro/ForoDetails.jsx
import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
  IonPage,
  IonContent,
  IonSpinner,
  IonToast,
  IonButton,
  IonAlert,
} from "@ionic/react";
import {
  getForo,
  getMensajes,
  subscribeToForo, 
  getSuscriptores,
} from "@/services/foro-service";
import Header from "@/components/header";
import Footer from "@/components/footer";
import useForumChat from "@/hooks/useForumChat";
import { useTranslation } from "react-i18next"; 
import { useAuth } from "@/contexts/AuthContext";

import ForoHeaderDetails from "./ForoHeaderDetails";
import MessagesList from "./MessagesList";
import ChatInput from "./ChatInput";

const ForoDetails = () => {
  const { t } = useTranslation("foros");
  const navigate = useNavigate();
  const { id } = useParams();
  const { user, token } = useAuth();
  const currentUserName = user?.nombre;
  const currentUserEmail = user?.email;

  const [foro, setForo] = useState(null);
  const [historicalMessages, setHistoricalMessages] = useState([]);
  const [loadingInitialData, setLoadingInitialData] = useState(true);
  const [error, setError] = useState(null);
  const [messageInput, setMessageInput] = useState("");
  const [hasSubscribed, setHasSubscribed] = useState(false); 

  const {
    isConnected,
    forumMessages,
    notifications,
    error: chatError,
    sendMessage,
  } = useForumChat(id, token);

  const [showBanner, setShowBanner] = useState(false);
  const [bannerText, setBannerText] = useState("");

  // ─── CARGA INICIAL ─────────────────────────────────────────────────────────────
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoadingInitialData(true);
        const fetchedForo = await getForo(id);
        const fetchedHistorical = await getMensajes(id);
        let suscriptores = [];
        try {
          // Obtener suscriptores para determinar el estado inicial del toggle
          suscriptores = await getSuscriptores(id);
        } catch (susError) {
          suscriptores = [];
          console.error("Error al cargar suscriptores:", susError); 
        }
        // Verificar si el usuario actual ya está suscrito
        const yaSuscrito = suscriptores.some(
          (u) => u.email === currentUserEmail
        );
        setHasSubscribed(yaSuscrito); // Actualiza el estado de suscripción
        setForo(fetchedForo);
        setHistoricalMessages(fetchedHistorical);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoadingInitialData(false);
      }
    };
    loadData();
  }, [id, currentUserEmail]);
  // ────────────────────────────────────────────────────────────────────────────────

  // Mapear mensajes históricos …
  const mappedHistorical = historicalMessages.map((m) => ({
    username: m.nombre || t("details.chat.unknownUser"),
    content: m.content || t("details.chat.noContent"),
    timestamp: m.fechaEnvio ? new Date(m.fechaEnvio) : new Date(),
  }));

  // Mapear mensajes en vivo (STOMP)
  const mappedLive = forumMessages.map((m) => {
    let rawDate;
    if (m.timestampRaw instanceof Date) {
      rawDate = m.timestampRaw;
    } else if (typeof m.timestampRaw === "string") {
      rawDate = new Date(m.timestampRaw);
      if (isNaN(rawDate.getTime())) {
        rawDate = new Date();
      }
    } else {
      rawDate = new Date();
    }
    return {
      username: m.username || t("details.chat.unknownUser"),
      content: m.content || t("details.chat.noContent"),
      timestamp: rawDate,
    };
  });

  // Combinar todos los mensajes (antiguos + nuevos) y ordenarlos
  const allMessages = [...mappedHistorical, ...mappedLive].sort(
    (a, b) => a.timestamp.getTime() - b.timestamp.getTime()
  );
  const formattedMessages = allMessages.map((msg) => ({
    username: msg.username,
    content: msg.content,
    timestampRaw: msg.timestamp,
    timestamp: msg.timestamp.toLocaleString("es-ES"),
  }));

  // ─── Efecto para “nuevo mensaje” ───────────────────────────────────────────────
  useEffect(() => {
    if (notifications.length === 0) return;

    const lastNotif = notifications[notifications.length - 1];
    setBannerText(lastNotif.text);

    setShowBanner(true);

    const timeoutId = setTimeout(() => {
      setShowBanner(false);
    }, 4000);

    return () => clearTimeout(timeoutId);
  }, [notifications]);

  // ─── Enviar mensaje ───────────────────────────────────────────────────────────
  const handleSendMessage = useCallback(async () => {
    if (messageInput.trim() && isConnected) {
      try {
        // Si el usuario no está suscrito, suscríbelo automáticamente al enviar un mensaje
        if (!hasSubscribed) {
          await subscribeToForo(id);
          setHasSubscribed(true); // Actualiza el estado de suscripción
        }
        sendMessage(
          messageInput.trim(),
          currentUserName || t("details.chat.unknownUser")
        );
        setMessageInput("");
      } catch (err) {
        console.error("[ForoDetails] Error al enviar mensaje:", err);
        setError(
          t("details.chat.sendOrSubscribeError", { error: err.message })
        );
      }
    } else if (!isConnected) {
      setError(t("details.chat.notConnectedError"));
    } else {
      setError(t("details.chat.emptyMessageError"));
    }
  }, [
    messageInput,
    isConnected,
    hasSubscribed,
    id,
    currentUserName,
    sendMessage,
    t,
  ]);
  // ────────────────────────────────────────────────────────────────────────────────

  // ─── Estados de carga / error antes de renderizar ────────────────────────────────
  if (!foro && !loadingInitialData && !error) {
    return (
      <IonPage>
        <IonContent fullscreen>
          <Header />
          <div className="container mx-auto px-4 py-8 text-center">
            <h1 className="text-2xl font-bold mb-4">
              {t("details.notFound.title")}
            </h1>
            <p className="mb-4">{t("details.notFound.message")}</p>
            <Link to="/foro">
              {/* Usar un botón HTML con estilos Tailwind */}
              <button className="!bg-blue-600 !text-white !py-2 !px-4 !rounded-md hover:!bg-blue-700 !transition-colors">
                {t("details.notFound.button")}
              </button>
            </Link>
          </div>
          <Footer />
        </IonContent>
      </IonPage>
    );
  }
  if (loadingInitialData) {
    return (
      <IonPage>
        <IonContent fullscreen className="ion-text-center ion-padding-top">
          <IonSpinner name="lines-small" />
          <p>{t("details.loading")}</p>
        </IonContent>
      </IonPage>
    );
  }
  if (error) {
    return (
      <IonPage>
        <IonContent fullscreen>
          <Header />
          <div className="text-center py-4 text-red-600">
            <p>
              {t("details.error.prefix")} {error}
            </p>
            <Link to="/foro">
              {/* Usar un botón HTML con estilos Tailwind */}
              <button className="!bg-blue-600 !text-white !py-2 !px-4 !rounded-md hover:!bg-blue-700 !transition-colors">
                {t("details.error.button")}
              </button>
            </Link>
          </div>
          <Footer />
        </IonContent>
      </IonPage>
    );
  }

  // ─── Render final (Foro + Mensajes + Chat Input) ───────────────────────────────
  return (
    <IonPage>
      <IonContent fullscreen className="ion-padding">
        <Header />

        <div className="container mx-auto px-4 py-8">
          {/* Encabezado del foro */}
          <ForoHeaderDetails
            foro={foro}
            messageCount={formattedMessages.length}
            hasSubscribed={hasSubscribed} 
            setHasSubscribed={setHasSubscribed}
          />

          {/* Aquí mostramos un pequeño banner/toast si `showBanner` es true */}
          <IonToast
            isOpen={showBanner}
            message={bannerText}
            duration={3000}
            color="tertiary"
            position="top"
            onDidDismiss={() => setShowBanner(false)}
          />

          {/* Lista de mensajes en un container con scroll */}
          <MessagesList
            messages={formattedMessages}
            currentUserName={currentUserName}
            emptyText={t("details.chat.noMessages")}
          />

          {/* Input para enviar mensaje */}
          <ChatInput
            messageInput={messageInput}
            setMessageInput={setMessageInput}
            handleSendMessage={handleSendMessage}
            isConnected={isConnected}
            user={user}
            t={t}
          />
        </div>

        <Footer />
      </IonContent>
    </IonPage>
  );
};

export default ForoDetails;
