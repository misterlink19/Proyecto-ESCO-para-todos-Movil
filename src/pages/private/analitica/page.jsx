import CardKpi from "@/components/analitica/CardKpi";
import GraficoBarra from "@/components/analitica/GraficoBarra";
import GraficoLineal from "@/components/analitica/GraficoLineal";
import TablaBusqueda from "@/components/analitica/TablaBusqueda";
import Footer from "@/components/footer";
import Header from "@/components/header";
import SideBar from "@/components/sideBar";
import EstadisticasService from "@/services/estadistica-service";
import { IonContent, IonPage } from "@ionic/react";
import { useEffect, useState } from "react";


const Analitica = () => {
    const [datosBusquedaPorDia, setDatosBusquedaPorDia] =useState(null)
    const [datosUsuariosPorDia, setDatosUsuariosPorDia] =useState(null)
    const [resultados, setResultados] = useState(null);
    const [busquedasDelDia, setBusquedasDelDia] = useState(0);

    const buscarDatos = async () =>{
        try {
            const respuesta = await EstadisticasService.obtenerDashboard();
            setResultados(respuesta)

            let cantidadBusquedas = 0
            const datosDia = respuesta.busquedasPorDia.map((dia) => {

                cantidadBusquedas += dia.cantidad;

                const fecha = new Date(dia.fecha);
                const opciones = { day: '2-digit', month: 'short' }; 
                const nombre = fecha.toLocaleDateString('es-ES', opciones);
                return {
                        name: nombre,
                        value: dia.cantidad
                };
            })

            const datosUsuarios = respuesta.usuariosPorDia.map((dia) => {
                const fecha = new Date(dia.fecha);
                const opciones = { day: '2-digit', month: 'short' }; 
                const nombre = fecha.toLocaleDateString('es-ES', opciones);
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
            console.error("Error al buscar los datos:", error.message);
        }
    }

    useEffect(() => {
        buscarDatos();
    }, [])

    if(!resultados){
        return (
            <h1>loading...</h1>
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
                                <h1 className="!text-3xl !font-bold !text-[#003060]">Analytics Dashboard</h1>
                                <p className="!text-muted-foreground">Estadísticas y métricas de uso de la plataforma</p>
                            </div>
                            <div className="grid gap-4 md:grid-cols-4">
                                <CardKpi titulo="Total de Usuarios" dato={resultados.totalUsuarios}></CardKpi>
                                <CardKpi titulo="Usuarios Activos" dato={resultados.usuariosActivos}></CardKpi>
                                <CardKpi titulo="Porcentaje de Usuarios Activos" dato={resultados.porcentajeActivos.toFixed(2) }></CardKpi>
                                <CardKpi titulo="Cantidad de Busquedas Hoy" dato={busquedasDelDia}></CardKpi>
                            </div>
                            <div className="grid gap-6 md:grid-cols-2">
                                <GraficoLineal titulo="Busquedas Por Dia" descripcion="Número de búsquedas realizadas en los últimos 11 días" datos={datosBusquedaPorDia}></GraficoLineal>
                                <GraficoLineal titulo="Usuarios Registrados por Dia" descripcion="Nuevos usuarios registrados en los últimos 11 días" datos={datosUsuariosPorDia}></GraficoLineal>
                            </div>
                        </div>


                    </div>
                </div>

                <Footer />
            </IonContent>
        </IonPage>
    )
}

export default Analitica;