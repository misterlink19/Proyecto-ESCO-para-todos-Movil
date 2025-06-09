import CardKpi from "@/components/analitica/CardKpi";
import GraficoLineal from "@/components/analitica/GraficoLineal";
import TablaBusqueda from "@/components/analitica/TablaBusqueda";
import Footer from "@/components/footer";
import Header from "@/components/header";
import SideBar from "@/components/sideBar";
import EstadisticasService from "@/services/estadistica-service";
import { IonContent, IonPage } from "@ionic/react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next"; 


const Analitica = () => {
    const { t, i18n } = useTranslation("analitica"); 

    const [datosBusquedaPorDia, setDatosBusquedaPorDia] =useState(null)
    const [datosUsuariosPorDia, setDatosUsuariosPorDia] =useState(null)
    const [resultados, setResultados] = useState(null);
    const [busquedasDelDia, setBusquedasDelDia] = useState(0);

    const buscarDatos = async () =>{
        try {
            const respuesta = await EstadisticasService.obtenerDashboard();
            setResultados(respuesta)

            let cantidadBusquedas = 0
            // Usa i18n.language para la fecha localizada
            const currentLang = i18n.language || 'es'; 

            const datosDia = respuesta.busquedasPorDia.map((dia) => {
                cantidadBusquedas += dia.cantidad;

                const fecha = new Date(dia.fecha);
                const opciones = { day: '2-digit', month: 'short' };
            
                const nombre = fecha.toLocaleDateString(currentLang, opciones);
                return {
                        name: nombre,
                        value: dia.cantidad
                };
            })

            const datosUsuarios = respuesta.usuariosPorDia.map((dia) => {
                const fecha = new Date(dia.fecha);
                const opciones = { day: '2-digit', month: 'short' };
            
                const nombre = fecha.toLocaleDateString(currentLang, opciones);
                return {
                        name: nombre,
                        value: dia.cantidad
                    };
            })
            setDatosUsuariosPorDia(datosUsuarios)
            setDatosBusquedaPorDia(datosDia)
            setBusquedasDelDia(cantidadBusquedas)


            console.log(respuesta)
        } catch (error) {
            console.error(t("general.errorFetchingData"), error.message); 
        }
    }

    useEffect(() => {
        buscarDatos();
    }, [t, i18n.language]);

    if(!resultados){
        return (
            // Traducir el mensaje de carga
            <h1>{t("general.loading")}</h1>
        )
    }

    return (
        <IonPage>
            <IonContent fullscreen>
                <Header />

                <div className="flex flex-col md:flex-row flex-1 min-h-[calc(100vh-120px)]">
                    <SideBar />

                    <div className="flex-1 ion-padding overflow-auto">
                        <div className="space-y-6">
                            <div>
                                <h1 className="!text-3xl !font-bold !text-[#003060]">{t("general.analyticsDashboardTitle")}</h1>
                                <p className="!text-muted-foreground">{t("general.analyticsDashboardDescription")}</p>
                            </div>
                            <div className="grid gap-4 md:grid-cols-4">
                                <CardKpi titulo={t("general.totalUsers")} dato={resultados.totalUsuarios}></CardKpi>
                                <CardKpi titulo={t("general.activeUsers")} dato={resultados.usuariosActivos}></CardKpi>
                                <CardKpi titulo={t("general.activeUsersPercentage")} dato={resultados.porcentajeActivos.toFixed(2)}></CardKpi>
                                <CardKpi titulo={t("general.todaySearches")} dato={busquedasDelDia}></CardKpi>
                            </div>
                            <div className="grid gap-6 md:grid-cols-2">
                                <GraficoLineal
                                    titulo={t("general.searchesPerDayTitle")}
                                    descripcion={t("general.searchesPerDayDescription")}
                                    datos={datosBusquedaPorDia}
                                ></GraficoLineal>
                                <GraficoLineal
                                    titulo={t("general.usersRegisteredPerDayTitle")}
                                    descripcion={t("general.usersRegisteredPerDayDescription")}
                                    datos={datosUsuariosPorDia}
                                ></GraficoLineal>
                            </div>
                            <TablaBusqueda
                                datos={resultados.topBusquedas}
                         
                                title={t("searchTable.title")}
                                description={t("searchTable.description")}
                                positionHeader={t("searchTable.positionHeader")}
                                searchTermHeader={t("searchTable.searchTermHeader")}
                                quantityHeader={t("searchTable.quantityHeader")}
                                percentageHeader={t("searchTable.percentageHeader")}
                            ></TablaBusqueda>
                        </div>
                    </div>
                </div>

                <Footer />
            </IonContent>
        </IonPage>
    )
}

export default Analitica;