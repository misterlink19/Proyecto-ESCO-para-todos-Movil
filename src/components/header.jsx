// src/components/header.jsx
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { IonHeader, IonToolbar } from "@ionic/react";
import { useTranslation } from "react-i18next";
import logo from "../assets/logo.png";
import { useAuth } from "@/contexts/AuthContext";
import LanguageSelector from "./ui/LanguageSelector";
import UserDropdown from "./ui/UserDropdown";
import useNotifications from "@/hooks/useNotifications";
import NotificationsList from "@/components/foro/NotificationsList";

const Header = () => {
  const { t, i18n } = useTranslation();
  const { isAuthenticated, user, token, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const { notifications, error: notifError, clearNotifications } = useNotifications(token);

  const isAdmin =
    isAuthenticated && Array.isArray(user?.roles)
      ? user.roles.includes("ADMIN")
      : user?.role === "ADMIN";

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
  };

  const navigation = [
    { name: t("nav.home"), href: "/" },
    { name: t("nav.forum"), href: "/foro" },
    { name: t("nav.about"), href: "/about" },
    { name: t("nav.contact"), href: "/contact" },
  ];

  const handleLogout = () => {
    logout();
    if (pathname === "/perfil") {
      navigate("/", { replace: true });
    } else {
      window.location.reload();
    }
  };

  return (
    <>
      <IonHeader className="!bg-white dark:!bg-gray-950 !shadow-sm !z-50">
        {/* ... (resto del IonHeader y navegación desktop sin cambios) ... */}
        <IonToolbar>
          <div className="container mx-auto px-4 w-full">
            <div className="flex h-12 sm:h-16 items-center justify-between">
              <NavLink to="/" className="flex items-center !px-2 sm:!px-0">
                <img src={logo} alt="ESCO para todos" className="!h-8 sm:!h-10 !w-auto" />
              </NavLink>

              {/* Navegación Desktop */}
              <nav className="hidden md:flex items-center space-x-6">
                {navigation.map((item) => (
                  <NavLink
                    key={item.href}
                    to={item.href}
                    className={({ isActive }) =>
                      `!text-sm !font-medium !transition-colors hover:!text-blue-600 ${
                        isActive
                          ? "!text-blue-600"
                          : "!text-gray-700 dark:!text-gray-300"
                      }`
                    }
                  >
                    {item.name}
                  </NavLink>
                ))}
                {isAdmin && (
                  <NavLink
                    to="/usuarios"
                    className={({ isActive }) =>
                      `!text-sm !font-medium !transition-colors hover:!text-blue-600 ${
                        isActive
                          ? "!text-blue-600"
                          : "!text-gray-700 dark:!text-gray-300"
                      }`
                    }
                  >
                    {t("nav.usuarios")}
                  </NavLink>
                )}
              </nav>

              {/* Botones Desktop (campanita + user) */}
              <div className="hidden md:flex items-center space-x-3 relative">
                <LanguageSelector onLanguageChange={changeLanguage} />

                {isAuthenticated && (
                  <>
                    <NotificationsList
                      notifications={notifications}
                      onClear={clearNotifications}
                    />
                    <UserDropdown user={user} onLogout={handleLogout} />
                  </>
                )}
                {!isAuthenticated && (
                  <>
                    <NavLink
                      to="/login"
                      className="!text-sm !border !border-gray-300 !px-4 !py-1.5 !rounded dark:!text-gray-300 dark:!border-gray-600 hover:!bg-gray-100 dark:hover:!bg-gray-800"
                    >
                      {t("nav.login")}
                    </NavLink>
                    <NavLink
                      to="/register"
                      className="!bg-blue-600 !text-white !text-sm !px-4 !py-1.5 !rounded hover:!bg-blue-700"
                    >
                      {t("nav.register")}
                    </NavLink>
                  </>
                )}
              </div>

              {/* Toggle Mobile */}
              <div className="md:hidden">
                <button
                  type="button"
                  className="ml-2 inline-flex items-center justify-center rounded-md p-2 !text-gray-700 hover:!bg-gray-100 hover:!text-gray-900 focus:!outline-none focus:!ring-2 focus:!ring-inset focus:!ring-blue-600 dark:!text-gray-300 dark:hover:!bg-gray-800 dark:hover:!text-gray-100"
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                >
                  <span className="sr-only">{t("sr_only.open_menu")}</span>
                  {isMenuOpen ? (
                    <X className="!h-6 !w-6" aria-hidden="true" />
                  ) : (
                    <Menu className="!h-6 !w-6" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </IonToolbar>
      </IonHeader>

      {/* Menú Mobile */}
      {isMenuOpen && (
        <div className="md:hidden fixed inset-0 z-[50] flex justify-end">
          {/* Overlay semitransparente */}
          <div
            // Opción 1 (Tailwind con !important): className="absolute inset-0 !bg-black !bg-opacity-40"
            // Opción 2 (Tailwind RGBA con !important): className="absolute inset-0 !bg-[rgba(0,0,0,0.4)]"
            // Opción 3 (Inline style - más directo si Tailwind falla):
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.4)' }}
            className="absolute inset-0" // Mantén otras clases de layout si las tienes
            onClick={() => setIsMenuOpen(false)}
          ></div>

          {/* Contenido del menú */}
          <div className="relative w-3/4 max-w-xs h-full bg-white dark:bg-gray-950 shadow-lg p-4 z-[60] overflow-y-auto">
            <div className="flex justify-end">
              <button
                className="!p-2 !text-gray-700 hover:!bg-gray-100 !rounded-md dark:!text-gray-300 dark:hover:!bg-gray-800"
                onClick={() => setIsMenuOpen(false)}
              >
                <X className="!h-6 !w-6" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-4 space-y-2">
              {navigation.map((item) => (
                <NavLink
                  key={item.href}
                  to={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className={`block !rounded-md !px-3 !py-2 !text-base !font-medium ${
                    pathname === item.href
                      ? "!bg-blue-600 !text-white"
                      : "!text-gray-700 hover:!bg-gray-50 hover:!text-blue-600 dark:!text-gray-300 dark:hover:!bg-gray-800"
                  }`}
                >
                  {item.name}
                </NavLink>
              ))}
              {isAdmin && (
                <NavLink
                  to="/usuarios"
                  onClick={() => setIsMenuOpen(false)}
                  className={`block !rounded-md !px-3 !py-2 !text-base !font-medium ${
                    pathname === "/usuarios"
                      ? "!bg-blue-600 !text-white"
                      : "!text-gray-700 hover:!bg-gray-50 hover:!text-blue-600 dark:!text-gray-300 dark:hover:!bg-gray-800"
                  }`}
                >
                  {t("nav.usuarios")}
                </NavLink>
              )}
              <div className="mt-4 !px-3">
                <LanguageSelector onLanguageChange={changeLanguage} isMobile={true} />
              </div>

              <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                {!isAuthenticated ? (
                  <div className="space-y-2 !px-3">
                    <NavLink to="/login" onClick={() => setIsMenuOpen(false)}>
                      <button className="!w-full !border !border-gray-300 !px-4 !py-2 !text-sm !rounded dark:!border-gray-600 hover:!bg-gray-100 dark:hover:!bg-gray-800">
                        {t("nav.login")}
                      </button>
                    </NavLink>
                    <NavLink to="/register" onClick={() => setIsMenuOpen(false)}>
                      <button className="!w-full !bg-blue-600 !text-white !text-sm !px-4 !py-2 !rounded hover:!bg-blue-700">
                        {t("nav.register")}
                      </button>
                    </NavLink>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Sección de Usuario y Notificaciones */}
                    <div className="flex items-center justify-between !px-3 py-1.5">
                      <div className="!text-sm !text-gray-700 dark:!text-gray-300 flex items-center">
                        <span className="mr-2">👤</span> {/* Icono de usuario */}
                        {user?.nombre || t("nav.user")}
                      </div>
                      {/* Aquí es donde iría el icono de NotificationsList.
                        Necesitarías una prop como `renderAsIcon` o `isCompact` en tu
                        componente NotificationsList para que solo muestre el icono.
                        Ejemplo:
                      */}
                      <NotificationsList
                        notifications={notifications}
                        onClear={clearNotifications}
                        isMobileIcon={true} // Prop para renderizar solo el icono
                                            // o una versión muy compacta.
                                            // Debes implementar esta lógica en NotificationsList.
                      />
                    </div>

                    {/* Si NotificationsList no puede ser solo un icono y necesita mostrar su "caja"
                      como en la captura (pero sin el título "NOTIFICACIONES"), entonces la
                      estructura sería más bien:
                    */}
                    {/*
                    <div className="!text-sm !text-gray-700 dark:!text-gray-300 !px-3 !py-1.5">
                      👤 {user?.nombre || t("nav.user")}
                    </div>
                    <div className="px-1">
                      <div className="max-h-48 overflow-y-auto border rounded-md border-gray-200 dark:border-gray-700">
                        <NotificationsList
                            notifications={notifications}
                            onClear={clearNotifications}
                            isMobile={true} 
                        />
                      </div>
                    </div>
                    */}
                    
                    {/* Fin de la alternativa */}

                    <div className="!px-3">
                      <NavLink to="/perfil" onClick={() => setIsMenuOpen(false)}>
                        <button className="!w-full !border !border-gray-300 !px-4 !py-2 !text-sm !rounded dark:!border-gray-600 hover:!bg-gray-100 dark:hover:!bg-gray-800">
                          {t("nav.view_profile")}
                        </button>
                      </NavLink>
                    </div>
                    <div className="!px-3">
                      <button
                        onClick={() => {
                          handleLogout();
                          setIsMenuOpen(false);
                        }}
                        className="!w-full !text-sm !text-red-600 dark:!text-red-400 !border !border-red-500 !px-4 !py-2 !rounded hover:!bg-red-50 dark:hover:!bg-red-900"
                      >
                        {t("nav.logout")}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;