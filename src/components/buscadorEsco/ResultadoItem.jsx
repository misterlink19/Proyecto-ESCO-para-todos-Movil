import { BookOpen, Users, Award } from "lucide-react"


const ResultadoItem = ({ id, name, description, tipo }) => {

  return (
    <div
      key={id}
      className="!border !rounded-lg !p-4 hover:!border-[#00a19a] hover:!bg-gray-50 !transition-colors"
    >
      <div className="!flex !items-start !justify-between !mb-3">
        <div className="!flex !items-center !gap-2">
          <BookOpen className="!h-4 !w-4" />
          <h3 className="!font-semibold !text-lg">{name}</h3>
        </div>
      </div>

      <p className="!text-muted-foreground !mb-3 !leading-relaxed">{description}</p>

    </div>
  )
}

export default ResultadoItem;