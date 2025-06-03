// src/App.jsx

import { IonApp } from '@ionic/react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

import { AuthProvider } from './contexts/AuthContext'; 

// --- Componentes de V0.4 ---
import Home from './pages/public/home/page';
import About from './pages/public/about/page';
import Contact from './pages/public/contact/page';
import ForoPage from './pages/public/foro/page';
import Login from './pages/public/login/page';
import Register from './pages/public/register/page';
import MainLayout from './layouts/mainLayout';
import ForoDetails from './components/foro/ForoDetails'; 
import CrearForoPage from './pages/public/foro/crear/page'; 
import Perfil from './pages/public/perfil/page';

// Configuración del router de react-router-dom v6
const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <Home /> }, 
      { path: 'about', element: <About /> },
      { path: 'contact', element: <Contact /> },
      { path: 'login', element: <Login /> },
      { path: 'register', element: <Register /> },
      { path: 'perfil', element: <Perfil /> },

      // Rutas de Foros
      { path: 'foro', element: <ForoPage /> }, 
      { path: 'foro/:id', element: <ForoDetails /> }, 
      { path: 'foro/crear', element: <CrearForoPage /> }, 
    ],
  },
]);

function App() {
  return (
    <IonApp>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </IonApp>
  );
}

export default App;