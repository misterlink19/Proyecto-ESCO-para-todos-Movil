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
      {/* Ajustado para que el botón de retroceso y el título puedan apilarse en móviles */}
      <div className="!flex flex-col sm:flex-row !items-start sm:items-center !mb-4">
        <button
          onClick={() => navigate("/foro")}
          className="
            !flex !items-center
            !border !border-[#003060]
            !bg-white !text-[#003060]
            hover:!bg-[#003060]/10
            !rounded-md
            !px-3 !py-1
            !mb-2 sm:!mb-0 !mr-0 sm:!mr-4 {/* Espacio inferior en móvil, margen derecho en desktop */}
            !transition
          "
        >
          <ArrowLeft size={20} className="!mr-2" />
          <span className="!text-sm !font-medium">
            {t("details.backButton")}
          </span>
        </button>

        {/* El título se adapta al ancho restante o a una nueva línea */}
        <h1 className="!text-xl sm:!text-2xl !font-bold !text-[#003060] dark:!text-white !flex-grow"> {/* Ajuste de tamaño de fuente */}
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
          !mb-4 sm:!mb-6 {/* Reducido el margen inferior en móviles */}
          !border
          !rounded-xl
          !p-3 sm:!p-4 {/* Reducido el padding en móviles */}
          !bg-gray-100 dark:!bg-gray-800
          dark:!text-gray-200
          !text-gray-800
          "
        >
          <p className="!text-sm sm:!text-base !text-gray-800 dark:!text-gray-200"> {/* Ajuste de tamaño de fuente */}
            <span className="!font-semibold">
              {t("create.descripcionLabel", "Descripción")}:
            </span>{" "}
            {foro.descripcion}
          </p>
        </div>
      )}

      {/* Autor, fecha de creación, contador de mensajes y Toggle de Suscripción */}
      {/* Flex container para que los elementos se envuelvan en pantallas pequeñas */}
      <div className="!flex flex-col sm:flex-row !items-start sm:items-center !text-sm !text-gray-500 !mb-4 !gap-y-2 !gap-x-4"> {/* Ajustado gap */}
        <div className="flex flex-wrap items-center gap-x-2"> {/* Contenedor para autor, fecha, mensajes */}
          <span>
            {t("details.authorPrefix")}{" "}
            <span className="!font-semibold">
              {foro?.autor?.nombre || t("titles.defaultAuthor")}
            </span>
          </span>
          <span className="hidden sm:inline">{" • "}</span> {/* El bullet point se oculta en móviles pequeños */}
          <span>
            {foro?.fechaCreacion
              ? new Date(foro.fechaCreacion).toLocaleDateString("es-ES")
              : foro?.lastUpdate
              ? new Date(foro.lastUpdate).toLocaleDateString("es-ES")
              : t("details.unknownDate", "Fecha Desconocida")}
          </span>
          <span className="!flex !items-center !ml-2"> {/* Añadido margen izquierdo para separación */}
            <span className="!mr-1 text-base">💬</span>{" "} {/* Icono de chat y tamaño ajustado */}
            {t("details.messageCountSuffix", { count: messageCount })}
          </span>
        </div>

        {/* Toggle de Suscripción - se moverá a la siguiente línea si no hay espacio */}
        {isAuthenticated && (
          <div className="!flex !items-center !mt-2 sm:!mt-0 !ml-auto sm:!ml-0"> {/* Margen superior en móvil, reset en desktop, ml-auto para alinear a la derecha en sm+ */}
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
                    !block !w-12 !h-7 !rounded-full !transition-colors !duration-300 {/* Reducido tamaño del toggle */}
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
                    !dot !absolute !left-0.5 !top-0.5 !bg-white !w-6 !h-6 !rounded-full !transition-transform !duration-300 {/* Ajuste de posición y tamaño */}
                    ${hasSubscribed ? "!translate-x-5" : "!translate-x-0"} {/* Ajuste de traslación */}
                  `}
                ></div>
              </div>
              <span className="!ml-2 !text-gray-700 dark:!text-gray-300 !font-medium !text-sm"> 
                {hasSubscribed
                  ? t("details.subscription.subscribed")
                  : t("details.subscription.subscribe")}
              </span>
            </label>
            {isTogglingSubscription && (
              <span className="!ml-2 !text-blue-500 !text-xs">Cargando...</span> 
            )}
            {toggleError && (
              <span className="!ml-2 !text-red-500 !text-xs"> 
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