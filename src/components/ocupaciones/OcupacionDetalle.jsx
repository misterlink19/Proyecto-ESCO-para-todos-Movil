import { IonContent, IonPage } from "@ionic/react";
import Header from "../header";
import SideBar from "../sideBar";
import Footer from "../footer";
import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowLeft , BookOpen } from "lucide-react"
import CompetenciaItem from "../competencias/CompetenciaItem";
import { OcupacionesService } from "@/services/ocupaciones-service";
import { CompetenciaService } from "@/services/competencia-service";
import { DatosService } from "@/services/datos-service";
import { useTranslation } from "react-i18next";


const OcupacionDetalle = () => {
    const { t } = useTranslation("ocupacion");
    const [usuario, setUsuario] = useState(null);
    const [usuarioCompetencias, setUsuarioCompetencias] = useState(new Set())
    const [error, setError] = useState(null);
    const { id } = useParams();
    const [mensaje, setMensaje] = useState("");
    const [ocupacion, setOcupacion] = useState(null)
    const navigate = useNavigate();
    const [competenciasDisponibles, setCompetenciasDisponibles] = useState([]);

    const fetchUsuarioActualizado = async () => {
        try {
          const datos = await DatosService.fetchUserProfile();
          setUsuario(datos);
          setUsuarioCompetencias(new Set(datos.competencias.map(c => c.id)));
        } catch (err) {
          console.error("ERROR al actualizar los datos del usuario", err); 
          setError(err.message || "Error desconocido");
        }
    };
    useEffect(() => {
        fetchUsuarioActualizado();
        CompetenciaService.obtenerTodas()
            .then((datos) => {
                setCompetenciasDisponibles(datos)
            })
            .catch(() => setMensaje(t("occupationDetail.errorLoadingCompetencies"))); 
        OcupacionesService.obtenerTodas()
            .then((datos) => {
                setOcupacion(datos.find((o) => o.id === id))
            })
            .catch(() => setMensaje(t("occupationDetail.errorLoadingOccupations"))); 
          
    }, [id, t]); // Añadir 't' a las dependencias del useEffect

    if(!ocupacion || !competenciasDisponibles || !usuario || usuarioCompetencias.size === 0){ // Usar .size para Sets

        return <h1>{t("occupationDetail.loading")}</h1> 
    }
    
    const idsEsenciales = new Set(
        ocupacion.competencias
            .filter(c => c.tipoRelacion === "essential")
            .map(c => c.competenciaId)
    );

    const idsOpcionales = new Set(
        ocupacion.competencias
            .filter(c => c.tipoRelacion === "optional")
            .map(c => c.competenciaId)
    );

    const competenciasEsenciales = competenciasDisponibles.filter(c => idsEsenciales.has(c.id));
    const competenciasOpcionales = competenciasDisponibles.filter(c => idsOpcionales.has(c.id));
    const todos = competenciasDisponibles.filter(c => idsEsenciales.has(c.id) || idsOpcionales.has(c.id));

    const toggleCompetencia = async (competenciaId) => { // Renombrado id a competenciaId para claridad
        if (!usuario) return; 

        const yaTiene = usuarioCompetencias.has(competenciaId); // Usar competenciaId
        try {
            if (yaTiene) {
                await CompetenciaService.eliminarCompetencias([competenciaId]); // Usar competenciaId
                setMensaje(t("occupationDetail.competenceRemoved")); 

                setUsuarioCompetencias(prev => {
                    const nuevoSet = new Set(prev);
                    nuevoSet.delete(competenciaId); // Usar competenciaId
                    return nuevoSet;
                });

            } else {
                await CompetenciaService.asignarCompetencias([competenciaId]); // Usar competenciaId
                setMensaje(t("occupationDetail.competenceAdded")); 

                setUsuarioCompetencias(prev => {
                    const nuevoSet = new Set(prev);
                    nuevoSet.add(competenciaId); // Usar competenciaId
                    return nuevoSet;
                });

            }
            await fetchUsuarioActualizado();
        } catch (error) {
            setMensaje(t("occupationDetail.errorTogglingCompetence")); 
        }
    };

    const enPerfil = (competenciaId) =>{ // Renombrado id a competenciaId para claridad
      return usuarioCompetencias.has(competenciaId); // Usar competenciaId
    }

    return (
        <IonPage>
            <IonContent fullscreen>
                <Header />

                <div className="flex flex-col md:flex-row flex-1 min-h-[calc(100vh-120px)]"> 
                    <SideBar />

                    <div className="flex-1 ion-padding overflow-auto">
                        
                        <div className="!space-y-6">
                            <div className="!flex !items-center !gap-4">
                                <Button variant="ghost" onClick={() => navigate(-1)}>
                                <ArrowLeft className="!mr-2 !h-4 !w-4" /> {t("occupationDetail.backToOccupations")}
                                </Button>
                            </div>

                            <Card>
                                <CardHeader>
                                <div className="!flex !items-start !justify-between">
                                    <div className="!space-y-2">
                                    <CardTitle className="!text-2xl">{ocupacion?.nombre}</CardTitle>
                                    <div className="!flex !gap-2">
                                        <Badge variant="outline">{t("occupationDetail.iscoPrefix")}: {ocupacion?.codigoIsco}</Badge>
                                        <Badge variant="secondary">{t("occupationDetail.educationBadge")}</Badge>
                                    </div>
                                    </div>
                                </div>
                                <CardDescription className="!text-base !leading-relaxed">
                                        {ocupacion?.descripcion}
                                </CardDescription>
                                </CardHeader>
                            </Card>

                            <div className="!grid !gap-4 md:!grid-cols-3">
                                <Card>
                                <CardHeader className="!flex !flex-row !items-center !justify-between !space-y-0 !pb-2">
                                    <CardTitle className="!text-sm !font-medium">{t("occupationDetail.totalCompetencies")}</CardTitle>
                                    <BookOpen className="!h-4 !w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="!text-2xl !font-bold">{ocupacion?.competencias.length}</div>
                                    <p className="!text-xs text-muted-foreground">{t("occupationDetail.associatedCompetencies")}</p>
                                </CardContent>
                                </Card>
                                <Card>
                                <CardHeader className="!flex !flex-row !items-center !justify-between !space-y-0 !pb-2">
                                    <CardTitle className="!text-sm !font-medium">{t("occupationDetail.essentialCount")}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="!text-2xl !font-bold !text-green-600">{competenciasEsenciales?.length}</div>
                                    <p className="!text-xs text-muted-foreground">{t("occupationDetail.essentialCompetenciesLabel")}</p>
                                </CardContent>
                                </Card>
                                <Card>
                                <CardHeader className="!flex !flex-row !items-center !justify-between !space-y-0 !pb-2">
                                    <CardTitle className="!text-sm !font-medium">{t("occupationDetail.optionalCount")}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="!text-2xl !font-bold !text-blue-600">{competenciasOpcionales?.length}</div>
                                    <p className="!text-xs text-muted-foreground">{t("occupationDetail.optionalCompetenciesLabel")}</p>
                                </CardContent>
                                </Card>
                            </div>

                            <Tabs defaultValue="esenciales" className="!space-y-6">
                                <TabsList className="!flex !flex-wrap !bg-muted !p-[3px] !gap-[3px] !rounded-lg !w-full !h-auto">
                                    <TabsTrigger value="esenciales" className="!p-2">{t("occupationDetail.tabEssential", { count: competenciasEsenciales?.length })}</TabsTrigger> {/* Traducido con interpolación */}
                                    <TabsTrigger value="opcionales" className="!p-2">{t("occupationDetail.tabOptional", { count: competenciasOpcionales?.length })}</TabsTrigger> {/* Traducido con interpolación */}
                                    <TabsTrigger value="todas" className="!p-2">{t("occupationDetail.tabAll", { count: ocupacion?.competencias.length })}</TabsTrigger> {/* Traducido con interpolación */}
                                </TabsList>

                                <TabsContent value="esenciales" className="!space-y-4">
                                {competenciasEsenciales?.map((c) => (
                                    <CompetenciaItem key={c.id} categoria="essential" competencia={c} asignado={enPerfil(c.id)} onToggle={() => toggleCompetencia(c.id)} />
                                ))}
                                </TabsContent>

                                <TabsContent value="opcionales" className="!space-y-4">
                                {competenciasOpcionales?.map((c) => (
                                    <CompetenciaItem key={c.id} competencia={c} categoria="optional" asignado={enPerfil(c.id)} onToggle={() => toggleCompetencia(c.id)} />
                                ))}
                                </TabsContent>

                                <TabsContent value="todas" className="!space-y-4">
                                {todos?.map((c) => (
                                    <CompetenciaItem key={c.id} categoria={c.tipoRelacion || 'unknown'} competencia={c} asignado={enPerfil(c.id)} onToggle={() => toggleCompetencia(c.id)} />
                                ))}
                                </TabsContent>
                            </Tabs>
                            </div>

                    </div>
                </div>

                <Footer />
            </IonContent>
        </IonPage>
    )
}

export default OcupacionDetalle;
