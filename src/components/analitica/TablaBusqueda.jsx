import { BarChart, Bar, Rectangle, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { useTranslation } from 'react-i18next'; 

const busquedasMasFrecuentes = [
  { termino: "desarrollador software", cantidad: 156, porcentaje: 18.5 },
  { termino: "programación java", cantidad: 134, porcentaje: 15.9 },
  { termino: "bases de datos", cantidad: 98, porcentaje: 11.6 },
  { termino: "metodologías ágiles", cantidad: 87, porcentaje: 10.3 },
  { termino: "análisis sistemas", cantidad: 76, porcentaje: 9.0 },
  { termino: "seguridad informática", cantidad: 65, porcentaje: 7.7 },
  { termino: "inteligencia artificial", cantidad: 54, porcentaje: 6.4 },
  { termino: "desarrollo web", cantidad: 43, porcentaje: 5.1 },
  { termino: "gestión proyectos", cantidad: 38, porcentaje: 4.5 },
  { termino: "machine learning", cantidad: 32, porcentaje: 3.8 },
]


const TablaBusqueda = ({datos}) => {
    const { t } = useTranslation("analitica"); 

    return (
        <Card>
          <CardHeader>
            <CardTitle>{t("searchTable.title")}</CardTitle> 
            <CardDescription>{t("searchTable.description")}</CardDescription> 
          </CardHeader>
          <CardContent>
            <div className="!overflow-x-auto">
              <table className="!w-full">
                <thead>
                  <tr className="!border-b">
                    <th className="!text-left !py-2 !px-4 !font-medium">{t("searchTable.positionHeader")}</th> 
                    <th className="!text-left !py-2 !px-4 !font-medium">{t("searchTable.searchTermHeader")}</th> 
                    <th className="!text-right !py-2 !px-4 !font-medium">{t("searchTable.quantityHeader")}</th> 
                    <th className="!text-right !py-2 !px-4 !font-medium">{t("searchTable.percentageHeader")}</th> 
                  </tr>
                </thead>
                <tbody>
                  {datos.map((item, index) => (
                    <tr key={item.termino} className="!border-b hover:!bg-gray-50">
                      <td className="!py-3 !px-4">
                        <span className="!flex !h-6 !w-6 !items-center !justify-center !rounded-full !bg-gray-100 !text-xs !font-medium">
                          {index + 1}
                        </span>
                      </td>
                      <td className="!py-3 !px-4 !font-medium">{item.termino}</td>
                      <td className="!py-3 !px-4 !text-right !font-semibold">{item.cantidad}</td>
                      <td className="!py-3 !px-4 !text-right">
                        <span className="!inline-flex !items-center !rounded-full !bg-green-100 !px-2 !py-1 !text-xs !font-medium !text-green-800">
                          {item.porcentaje.toFixed(2)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
    )
}

export default TablaBusqueda;
