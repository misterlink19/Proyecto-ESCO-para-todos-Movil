import { useState } from "react"
import { useLocation, Link } from "react-router-dom"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import {
  BookOpen,
  MessageSquare,
  Search,
  Users,
  BarChart3,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { useTranslation } from "react-i18next"; 

const userRole = "admin" // Esto debería venir del AuthContext en un entorno real
const currentUser = { // Esto debería venir del AuthContext en un entorno real
  name: "María García",
  email: "maria.garcia@universidad.edu",
  avatar: "https://ui-avatars.com/api/?name=MG&background=00a19a&color=fff",
}

const SideBar = () => {
  const { t } = useTranslation("common"); 
  const location = useLocation()
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  // Define los items del menú aquí para usar las traducciones
  const userMenuItems = [
    { title: t("sidebar.competenciasEsco"), url: "/usuario/competencias", icon: BookOpen },
    { title: t("sidebar.ocupacionesEsco"), url: "/usuario/ocupaciones", icon: Users },
    { title: t("sidebar.foro"), url: "/usuario/foro", icon: MessageSquare },
    { title: t("sidebar.buscadorEsco"), url: "/usuario/buscador", icon: Search },
  ]

  const adminMenuItems = [
    { title: t("sidebar.users"), url: "/usuarios", icon: Users }, 
    { title: t("sidebar.statistics"), url: "/estadisticas", icon: BarChart3 },
  ]

  const isActive = (url) => location.pathname === url

  return (
    <>
      {/* Botón flotante móvil */}
      <button
        className={
          "!fixed !z-50 md:!hidden !bg-[#00a19a] !text-white !p-2 !rounded-full !transition-all !duration-300 !ease-in-out " +
          (isMobileOpen
            ? "!left-[15.5rem] !top-1/2 !-translate-y-1/2"
            : "!left-2 !top-1/2 !-translate-y-1/2")
        }
        onClick={() => setIsMobileOpen(!isMobileOpen)}
      >
        {isMobileOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
      </button>

      {/* Backdrop en móvil */}
      {isMobileOpen && (
        <div
          className="fixed !inset-0 !bg-black/40 !z-30 md:!hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={
          "!bg-white !border-r !border-gray-200 !z-40 !flex !flex-col !transition-all !duration-300 " +
          (isMobileOpen
            ? "!fixed !w-64 !h-screen !left-0 !top-0 !translate-x-0 md:!static md:!w-64 md:!flex"
            : "!fixed !w-64 !h-screen -!translate-x-full !hidden md:!flex md:!static md:!w-64 md:!translate-x-0")
        }
      >
        {/* Header del Sidebar */}
        <div className="!flex !items-center !gap-2 !px-4 !py-4 !border-b !shrink-0">
          <div className="!flex !h-8 !w-8 !items-center !justify-center !rounded-lg !bg-[#00a19a] !text-white !font-bold">
            E
          </div>
          <div>
            <p className="!text-sm !font-semibold">{t("sidebar.titlePrefix")}</p>
            <p className="!text-xs !text-muted-foreground">{t("sidebar.titleSuffix")}</p>
          </div>
        </div>

        {/* Menú principal con scroll independiente */}
        <div className="!flex-1 !overflow-auto !px-2 !py-4">
          <p className="!text-xs !font-medium !text-muted-foreground !mb-2">{t("sidebar.mainSection")}</p>
          <nav className="!flex !flex-col !gap-1">
            {userMenuItems.map(({ title, url, icon: Icon }) => {
              const active = isActive(url)
              return (
                <Link
                  key={url}
                  to={url}
                  className={
                    "!flex !items-center !gap-2 !px-3 !py-2 !rounded-md !text-sm hover:!bg-gray-100 " +
                    (active
                      ? "!bg-gray-100 !font-semibold !text-black"
                      : "!text-[#333333]")
                  }
                >
                  <Icon
                    size={18}
                    className={active ? "!text-black" : "!text-[#333333]"}
                  />
                  {title}
                </Link>
              )
            })}
          </nav>

          {userRole === "admin" && (
            <>
              <p className="!text-xs !font-medium !text-muted-foreground !mt-6 !mb-2">{t("sidebar.adminSection")}</p>
              <nav className="!flex !flex-col !gap-1">
                {adminMenuItems.map(({ title, url, icon: Icon }) => {
                  const active = isActive(url)
                  return (
                    <Link
                      key={url}
                      to={url}
                      className={
                        "!flex !items-center !gap-2 !px-3 !py-2 !rounded-md !text-sm hover:!bg-gray-100 " +
                        (active
                          ? "!bg-gray-100 !font-semibold !text-black"
                          : "!text-[#333333]")
                      }
                    >
                      <Icon
                        size={18}
                        className={active ? "!text-black" : "!text-[#333333]"}
                      />
                      {title}
                    </Link>
                  )
                })}
              </nav>
            </>
          )}
        </div>

      </aside>
    </>
    )
}

export default SideBar
