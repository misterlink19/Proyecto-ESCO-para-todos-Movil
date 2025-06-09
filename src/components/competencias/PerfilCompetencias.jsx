import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Check } from "lucide-react"
import CompetenciaItem from "./CompetenciaItem";
import { useTranslation } from "react-i18next"; 


const PerfilCompetencias = ({competencias, onQuitar}) => {
    const { t } = useTranslation("competencia");
    
    return (
        <Card className="!bg-white !shadow-md !rounded-2xl !mt-4 !mb-4">
            <CardHeader>
                <CardTitle className="!text-xl !font-semibold !flex !items-center !gap-2">
                    <Check className="w-5 h-5 text-green-600" />
                    {t("profile.title")} ({competencias.length})
                </CardTitle>
                <CardDescription className="!text-sm !text-muted-foreground">
                    {t("profile.description")}
                </CardDescription>
            </CardHeader>

            <CardContent>
                {competencias.length === 0 ? (
                    <p className="!text-center !text-muted-foreground !py-4">
                        {t("profile.noCompetenciesAdded")}
                    </p>
                    ) : (
                    <div className="!grid !gap-3">
                        {competencias.map((competencia) => (
                            <CompetenciaItem
                                key={competencia.id}
                                competencia={competencia}
                                asignado={true}
                                onToggle={() => onQuitar(competencia.id)}
                            />
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    )
}

export default PerfilCompetencias;