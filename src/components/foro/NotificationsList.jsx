import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  IonBadge,
  IonModal,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonIcon,
} from "@ionic/react";
import { Bell, MessageSquare, Trash2, X } from "lucide-react";
import { useTranslation } from "react-i18next";

const NotificationsList = ({ notifications, onClear }) => {
  const { t } = useTranslation("foros");
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);

  const openModal = () => {
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    if (onClear) {
      onClear();
    }
  };

  const handleNotificationClick = (forumId) => {
    if (forumId) {
      navigate(`/foro/${forumId}`);
      closeModal();
    }
  };

  const handleClearAllClick = (e) => {
    e.stopPropagation(); // Evita que se cierre el modal si el botón está dentro de un elemento clickeable
    if (onClear) {
      onClear();
    }
  };

  return (
    <>
      {/* Botón de la Campana */}
      <button
        onClick={openModal}
        className="
          !relative !p-2 !rounded-full
          hover:!bg-gray-100 dark:hover:!bg-gray-700
          !transition-colors !duration-200
        "
      >
        <Bell className="!h-5 !w-5 !text-gray-700 dark:!text-gray-300 hover:!text-blue-600 dark:hover:!text-blue-400" />
        {notifications.length > 0 && (
          <IonBadge
            color="danger"
            className="!absolute !-top-1 !-right-1 !text-xs !font-bold !rounded-full !min-w-[18px] !h-[18px] !flex !items-center !justify-center"
          >
            {notifications.length}
          </IonBadge>
        )}
      </button>

      <IonModal
        isOpen={showModal}
        onDidDismiss={closeModal} // Cierra el modal al hacer clic fuera o al presionar ESC
        // Eliminamos el 'className' y 'style' aquí para dejar que Ionic maneje su apariencia por defecto
        // Ionic por defecto ya es responsivo (fullscreen en móvil, centrado en escritorio)
      >
        {/* Contenedor principal del modal con tus estilos de tarjeta de Tailwind */}
        {/* Este div es lo que realmente define el aspecto de tu "cuadro" */}
        <div className="
          !bg-white dark:!bg-gray-800
          !rounded-lg !shadow-xl !border !border-gray-200 dark:!border-gray-700
          !w-full !h-full !flex !flex-col // Ocupa el 100% del espacio que le da el IonModal
        ">
          {/* Encabezado del Modal */}
          <IonHeader className="!bg-white dark:!bg-gray-900 !shadow-sm">
            <IonToolbar className="!px-4 !py-2 !flex !justify-between !items-center">
              <IonTitle className="!text-lg !font-semibold !text-gray-800 dark:!text-gray-100 !p-0">
                {t("notifications.list.title")}
              </IonTitle>
              <div className="!flex !items-center !space-x-2">
                {notifications.length > 0 && (
                  <button
                    onClick={handleClearAllClick}
                    className="
                      !p-2 !rounded-full
                      hover:!bg-gray-100 dark:hover:!bg-gray-700
                      !transition-colors !duration-200
                      !flex !items-center !justify-center
                    "
                  >
                    <Trash2 className="!h-4 !w-4 !text-gray-600 dark:!text-gray-400 hover:!text-red-500" />
                  </button>
                )}
                <button
                  onClick={closeModal}
                  className="
                    !p-2 !rounded-full
                    hover:!bg-gray-100 dark:hover:!bg-gray-700
                    !transition-colors !duration-200
                    !flex !items-center !justify-center
                  "
                >
                  <X className="!h-5 !w-5 !text-gray-600 dark:!text-gray-400 hover:!text-gray-800 dark:hover:!text-gray-200" />
                </button>
              </div>
            </IonToolbar>
          </IonHeader>

          {/* Contenido del Modal */}
          <IonContent className="!bg-white dark:!bg-gray-800 !p-4">
            <IonList className="!ion-no-padding">
              {notifications.length === 0 ? (
                <div className="!flex !flex-col !items-center !justify-center !h-full !py-6 !px-4 !text-center">
                  <MessageSquare className="!h-16 !w-16 !text-gray-400 !mb-4" />
                  <p className="!text-lg !font-medium !text-gray-500 dark:!text-gray-400 !mb-2">
                    {t("notifications.list.noNotifications")}
                  </p>
                  <p className="!text-gray-400 dark:!text-gray-500 !text-sm">
                    {t("notifications.list.checkBackLater")}
                  </p>
                </div>
              ) : (
                <div className="!space-y-3">
                  {notifications.map((n, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleNotificationClick(n.forumId)}
                      className="
                        !flex !items-start !w-full
                        !p-3 !rounded-lg !border !border-gray-200 dark:!border-gray-700
                        hover:!bg-gray-100 dark:hover:!bg-gray-700 !transition-colors !duration-200
                        !text-left
                      "
                    >
                      <IonIcon
                        icon={MessageSquare}
                        className="!text-blue-500 dark:!text-blue-400 !text-xl !mr-3 !mt-1"
                      />
                      <IonLabel className="!ion-text-wrap !flex-grow">
                        <p className="!text-base !font-medium !text-gray-800 dark:!text-gray-200">
                          {n.text}
                        </p>
                        {n.forumId && (
                          <p className="!text-sm !text-blue-600 dark:!text-blue-400 !mt-1">
                            {t("notifications.list.viewForum")}
                          </p>
                        )}
                      </IonLabel>
                    </button>
                  ))}
                </div>
              )}
            </IonList>
          </IonContent>
        </div>
      </IonModal>
    </>
  );
};

export default NotificationsList;
