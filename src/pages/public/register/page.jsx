import RegisterForm from "@/components/resgister/RegisterForm";
import Header from "@/components/header";
import { IonPage, IonContent } from "@ionic/react"

const Register = () => {
    return (
        <IonPage>
            <IonContent fullscreen>
                <Header></Header>
                    <div className="container mx-auto px-4 py-8 flex justify-center items-center min-h-[calc(100vh-200px)]">
                        <RegisterForm />
                    </div>
            </IonContent>
        </IonPage>
    )
}

export default Register;


