import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

const CardKpi = ({titulo, dato}) => {
    
    return (
        <Card className="!pt-4 !pb-4">
          <CardHeader className="!flex !flex-row !items-center !justify-between !space-y-0 !pb-2 !pt-2">
            <CardTitle className="!text-sm">{titulo}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="!text-2xl !font-bold">{dato} </div>
          </CardContent>
        </Card>
    )
}

export default CardKpi;