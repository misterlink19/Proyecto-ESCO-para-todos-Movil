// src/components/foro/ForoHeaderDetails.jsx
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { subscribeToForo, unsubscribeFromForo } from "@/services/foro-service";

const ForoHeaderDetails = ({
  foro,
  messageCount,
  hasSubscribed,
  setHasSubscribed,
}) => {
  const navigate = useNavigate();
  const { t } = useTranslation("foros");
  const { isAuthenticated, user } = useAuth();

  // Estado local para el loading del interruptor
  const [isTogglingSubscription, setIsTogglingSubscription] = useState(false);
  const [toggleError, setToggleError] = useState(null);

  const handleToggleSubscription = async () => {
    if (!isAuthenticated) {
      // Usar un alert temporalmente, idealmente reemplazar con un modal o toast de la UI
      alert(t("details.subscription.loginRequired"));
      return;
    }

    setIsTogglingSubscription(true);
    setToggleError(null);
    try {
      if (hasSubscribed) {
        await unsubscribeFromForo(foro.id);
        setHasSubscribed(false);
      } else {
        await subscribeToForo(foro.id);
        setHasSubscribed(true);
      }
    } catch (error) {
      console.error("Error al cambiar suscripción:", error);
      setToggleError(
        t("details.subscription.toggleError", { error: error.message })
      );
      // Revertir el estado si hubo un error para que la UI refleje el estado real
      setHasSubscribed(!hasSubscribed);
    } finally {
      setIsTogglingSubscription(false);
    }
  };

  return (
    <>
      {/* Botón de retroceso + Título formateado */}
      <div className="!flex !items-center !mb-4">
        <button
          onClick={() => navigate("/foro")}
          className="
            !flex !items-center
            !border !border-[#003060]
            !bg-white !text-[#003060]
            hover:!bg-[#003060]/10
            !rounded-md
            !px-3 !py-1
            !mr-4
            !transition
          "
        >
          <ArrowLeft size={20} className="!mr-2" />
          <span className="!text-sm !font-medium">
            {t("details.backButton")}
          </span>
        </button>

        <h1 className="!text-2xl !font-bold !text-[#003060] dark:!text-white">
          <span className="!font-normal">
            {t("titles.cardTitlePrefix", "Título")}:
          </span>{" "}
          <span className="!font-semibold">{foro?.titulo}</span>
        </h1>
      </div>

      {/* Descripción formateada */}
      {foro?.descripcion && (
        <div
          className="
          !mb-6
          !border
          !rounded-xl
          !p-4
          !bg-gray-100 dark:!bg-gray-800
          dark:!text-gray-200
          !text-gray-800
          "
        >
          <p className="!text-gray-800 dark:!text-gray-200">
            <span className="!font-semibold">
              {t("create.descripcionLabel", "Descripción")}:
            </span>{" "}
            {foro.descripcion}
          </p>
        </div>
      )}

      {/* Autor, fecha de creación y contador de mensajes */}
      <div className="!flex !items-center !text-sm !text-gray-500 !mb-4 !flex-wrap !gap-3">
        <span>
          {t("details.authorPrefix")}{" "}
          <span className="!font-semibold">
            {foro?.autor?.nombre || t("titles.defaultAuthor")}
          </span>
        </span>
        <span>{" • "}</span>
        <span>
          {foro?.fechaCreacion
            ? new Date(foro.fechaCreacion).toLocaleDateString("es-ES")
            : foro?.lastUpdate
            ? new Date(foro.lastUpdate).toLocaleDateString("es-ES")
            : t("details.unknownDate", "Fecha Desconocida")}
        </span>
        <span className="!flex !items-center">
          <span className="!mr-1">💬</span>{" "}
          {t("details.messageCountSuffix", { count: messageCount })}
        </span>

        {/* Toggle de Suscripción */}
        {isAuthenticated && ( // Solo muestra el interruptor si el usuario está autenticado
          <div className="!flex !items-center !ml-auto">
            <label
              htmlFor="subscribe-toggle"
              className="!flex !items-center !cursor-pointer"
            >
              <div className="!relative">
                <input
                  type="checkbox"
                  id="subscribe-toggle"
                  className="!sr-only"
                  checked={hasSubscribed}
                  onChange={handleToggleSubscription}
                  disabled={isTogglingSubscription}
                />
                {/* Fondo del interruptor */}
                <div
                  className={`
                    !block !w-14 !h-8 !rounded-full !transition-colors !duration-300
                    ${
                      hasSubscribed
                        ? "!bg-blue-600"
                        : "!bg-gray-300 dark:!bg-gray-600"
                    }
                  `}
                ></div>
                {/* Círculo del interruptor */}
                <div
                  className={`
                    !dot !absolute !left-1 !top-1 !bg-white !w-6 !h-6 !rounded-full !transition-transform !duration-300
                    ${hasSubscribed ? "!translate-x-6" : "!translate-x-0"}
                  `}
                ></div>
              </div>
              <span className="!ml-3 !text-gray-700 dark:!text-gray-300 !font-medium">
                {hasSubscribed
                  ? t("details.subscription.subscribed")
                  : t("details.subscription.subscribe")}
              </span>
            </label>
            {isTogglingSubscription && (
              <span className="!ml-2 !text-blue-500">Cargando...</span>
            )}
            {toggleError && (
              <span className="!ml-2 !text-red-500 !text-sm">
                {toggleError}
              </span>
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default ForoHeaderDetails;
