// src/components/LoginForm.jsx
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { useAuth } from "@/contexts/AuthContext";
import { IonLoading } from "@ionic/react";
import { useTranslation } from "react-i18next";

const LoginForm = () => {
  const { t } = useTranslation("login");
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // Función de validación de email simple
  const validateEmail = (email) => {
    return /\S+@\S+\.\S+/.test(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); // Crucial para evitar la recarga de la página

    setLoading(true);
    setError(null); // Limpiar errores anteriores

    // Validación frontend: Email vacío o formato incorrecto
    if (!email.trim()) {
      setError(t("loginForm.emailRequired"));
      setLoading(false);
      return;
    }
    if (!validateEmail(email)) {
      setError(t("loginForm.invalidEmailFormat"));
      setLoading(false);
      return;
    }

    // Validación frontend: Contraseña vacía
    if (!password) {
      setError(t("loginForm.passwordRequired"));
      setLoading(false);
      return;
    }

    try {
      // Intenta iniciar sesión usando el método del AuthContext
      await login(email, password);
      // Si el login es exitoso, redirige al usuario a la página de origen o a la principal
      const from = location.state?.from || "/";
      navigate(from, { replace: true });
    } catch (err) {
      // Si hay un error durante el login (por ejemplo, credenciales incorrectas)
      // Ahora, `err.message` contendrá el mensaje exacto del backend
      // (ej. "Correo electrónico o contraseña incorrectos.")
      console.error("Error al intentar iniciar sesión:", err); // Útil para depuración

      let displayMessage = t("loginForm.genericLoginError"); // Mensaje de error genérico como fallback

      if (err instanceof Error) {
        // Intentamos traducir el mensaje que viene en `err.message`.
        // Si no se encuentra una clave de traducción para `err.message`,
        // `t()` devolverá el propio `err.message` como valor por defecto.
        // Esto es ideal porque `err.message` ya tiene el texto del backend.
        displayMessage = t(err.message, { defaultValue: err.message });
      }
      
      setError(displayMessage);
    } finally {
      // Independientemente del resultado, desactiva el estado de carga
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md !border !bg-white dark:!bg-gray-900 dark:!text-white">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold text-center !text-[#003060]">
          {t("loginForm.title")}
        </CardTitle>
        <CardDescription className="text-center !text-gray-600 dark:!text-gray-400">
          {t("loginForm.description")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">{t("loginForm.emailLabel")}</Label>
            <Input
              id="email"
              type="text"
              placeholder={t("loginForm.emailPlaceholder")}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">{t("loginForm.passwordLabel")}</Label>
              <span
                onClick={() => navigate("/forgot-password")}
                className="text-sm text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                {t("loginForm.forgotPassword")}
              </span>
            </div>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {/* Mostrar el error dinámicamente */}
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          <Button type="submit" className="w-full">
            {t("loginForm.loginButton")}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="flex flex-col space-y-4">
        <div className="text-center text-sm">
          {t("loginForm.noAccountPrompt")}{" "}
          <span
            onClick={() => navigate("/register")}
            className="text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
          >
            {t("loginForm.createAccountLink")}
          </span>
        </div>
      </CardFooter>
      <IonLoading
        isOpen={loading}
        message={t("loginForm.loadingMessage")}
        duration={0}
      />
    </Card>
  );
};

export default LoginForm;