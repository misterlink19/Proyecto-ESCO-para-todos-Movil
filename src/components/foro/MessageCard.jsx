// src/components/foro/MessageCard.jsx
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const MessageCard = ({ msg, isCurrentUser }) => {
  return (
    <Card
      className={`mb-4 ${
        isCurrentUser ? "bg-blue-50 ml-auto" : "bg-gray-50 mr-auto"
      } max-w-[80%] shadow-sm`} // Agregado shadow-sm para un ligero realce
    >
      <CardHeader className="p-3 pb-2"> {/* Aumentar padding a p-3 en general, mantener pb-2 para ajustar */}
        {/* Cambios en la estructura del header para mejor responsividad */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center"> {/* Permite apilar en móviles y luego flex-row en sm+ */}
          {/* Contenedor del Avatar y Nombre de Usuario */}
          <div className="flex items-center mb-1 sm:mb-0"> {/* mb-1 para espacio cuando se apila */}
            <Avatar className="h-7 w-7 mr-2 sm:h-8 sm:w-8"> {/* Ligeramente más pequeño en móviles */}
              <AvatarFallback className="text-sm sm:text-sm"> 
                {msg.username
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
            <CardTitle className="text-m sm:text-sm"> {/* Ajustar tamaño de fuente del nombre */}
              {msg.username}
            </CardTitle>
          </div>
          {/* Timestamp - alineado a la derecha en sm+, debajo en móviles */}
          <span className="text-xs text-gray-500 self-end sm:self-center">
            {msg.timestamp}
          </span>
        </div>
      </CardHeader>
      <CardContent className="px-3 pt-0.5 pb-2"> 
        <p className="text-sm break-words">{msg.content}</p> 
      </CardContent>
    </Card>
  );
};

export default MessageCard;