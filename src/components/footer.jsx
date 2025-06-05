// src/components/footer.jsx
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { IonFooter, IonToolbar } from '@ionic/react';
import logo from '../assets/logo.png';
import euFlag from '../assets/banderaEuropea.png';
import { useTranslation } from 'react-i18next';
import { ChevronDown, ChevronUp } from 'lucide-react'; // Iconos para el botón de despliegue

const Footer = () => {
  const { t } = useTranslation('common');
  const navigation = t('footer.navigationLinks', { returnObjects: true });
  const resources = t('footer.resourcesLinks', { returnObjects: true });
  const legal = t('footer.legalLinks', { returnObjects: true });
  const [showFull, setShowFull] = useState(false);

  // Datos agrupados para renderizado más fácil en móvil
  const mobileSections = [
    { title: t('footer.navigationTitle'), links: navigation, type: 'navlink' },
    { title: t('footer.resourcesTitle'), links: resources, type: 'external' },
    { title: t('footer.legalTitle'), links: legal, type: 'navlink' },
  ];

  return (
    <IonFooter className="ion-no-border"> {/* Añadimos ion-no-border para quitar el borde por defecto de Ionic */}
      <IonToolbar className="!p-0 !min-h-0"> {/* Eliminamos padding y altura mínima por defecto de Ionic */}
        <div className="w-full bg-[#003060] text-white">
          {/* === Versión de escritorio (md+) === */}
          <div className="hidden md:block container mx-auto px-4 py-8">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
              {/* Logo y descripción */}
              <div className="space-y-4">
                <NavLink to="/" className="flex items-center">
                  <img src={logo} alt="ESCO para todos" className="h-10 w-auto" />
                </NavLink>
                <p className="text-sm text-gray-300">{t('footer.description')}</p>
              </div>
              {/* Navegación */}
              <div>
                <h3 className="mb-4 text-lg font-semibold">{t('footer.navigationTitle')}</h3>
                <ul className="space-y-2 text-sm">
                  {navigation.map((item) => (
                    <li key={item.name}>
                      <NavLink
                        to={item.href}
                        className="text-white hover:text-blue-400 no-underline transition-colors"
                      >
                        {item.name}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
              {/* Recursos */}
              <div>
                <h3 className="mb-4 text-lg font-semibold">{t('footer.resourcesTitle')}</h3>
                <ul className="space-y-2 text-sm">
                  {resources.map((item) => (
                    <li key={item.name}>
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-white hover:text-blue-400 no-underline transition-colors"
                      >
                        {item.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              {/* Legal */}
              <div>
                <h3 className="mb-4 text-lg font-semibold">{t('footer.legalTitle')}</h3>
                <ul className="space-y-2 text-sm">
                  {legal.map((item) => (
                    <li key={item.name}>
                      <NavLink
                        to={item.href}
                        className="text-white hover:text-blue-400 no-underline transition-colors"
                      >
                        {item.name}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* === Versión móvil (xs / sm) === */}
          <div className="md:hidden px-4 py-6 text-center space-y-4">
            {/* Logo pequeño */}
            <NavLink to="/" className="inline-flex items-center justify-center">
              <img src={logo} alt="ESCO para todos" className="h-8 w-auto" />
            </NavLink>
            
            {/* Contenido expandible del footer */}
            <div className="mt-4 space-y-4">
              {mobileSections.map((section, index) => (
                <div key={index} className="border-b border-gray-700 pb-2"> {/* Separador para cada sección */}
                  <button
                    onClick={() => setShowFull((prev) => (prev === section.title ? null : section.title))} // Cambia para expandir/colapsar por sección
                    className="flex justify-between items-center w-full text-sm font-semibold text-white hover:text-blue-400 py-2"
                  >
                    {section.title}
                    {showFull === section.title ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </button>

                  {showFull === section.title && ( // Mostrar solo si esta sección está "activa"
                    <ul className="space-y-1 mt-2 text-sm text-gray-300">
                      {section.links.map((item) => (
                        <li key={item.name} className="block text-left"> {/* Alineación de texto a la izquierda */}
                          {section.type === 'navlink' ? (
                            <NavLink
                              to={item.href}
                              className="block text-white hover:text-blue-400 no-underline transition-colors"
                              onClick={() => setShowFull(null)} // Cierra la sección al navegar
                            >
                              {item.name}
                            </NavLink>
                          ) : (
                            <a
                              href={item.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block text-white hover:text-blue-400 no-underline transition-colors"
                            >
                              {item.name}
                            </a>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Derechos comunes */}
          <div className="border-t border-gray-700 pt-4 pb-4 px-4"> {/* Añadido pb-4 para más espacio */}
            <p className="text-xs text-center text-gray-400">
              &copy; {new Date().getFullYear()} {t('footer.copyright')}
            </p>
            <div className="mt-2 flex justify-center">
              <img src={euFlag} alt="European Union" className="h-5 w-auto" />
            </div>
          </div>
        </div>
      </IonToolbar>
    </IonFooter>
  );
};

export default Footer;