// src/pages/public/foro/crear/page.jsx
import CrearForo from "@/components/foro/crearForo";
import { IonPage, IonContent, IonButtons, IonIcon, IonButton } from "@ionic/react"; 
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Header from "@/components/header";
import Footer from "@/components/footer"; 


const CrearForoPage = () => {
  const { t } = useTranslation('foros');
  const navigate = useNavigate();

  return (
    <IonPage>
      <IonContent fullscreen>
        <Header /> 
        <div className="container mx-auto px-4 py-8 flex justify-center items-center min-h-[calc(100vh-200px)]">
          <CrearForo />
        </div>
        <Footer /> 
      </IonContent>
    </IonPage>
  );
};

export default CrearForoPage;