import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { NotificationProvider } from './context/NotificationContext';
import { AdminLayout } from './components/templates/AdminLayout';
import { DashboardPage } from './pages/DashboardPage';
import { UsuariosPage } from './pages/UsuariosPage';
import { ProductosPage } from './pages/ProductosPage';
import { FeriasPage } from './pages/FeriasPage';
import { AsignarPage } from './pages/AsignarPage';

export default function App() {
  return (
    <NotificationProvider>
      <HashRouter>
        <Routes>
          <Route element={<AdminLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/usuarios" element={<UsuariosPage />} />
            <Route path="/productos" element={<ProductosPage />} />
            <Route path="/ferias" element={<FeriasPage />} />
            <Route path="/asignaciones" element={<AsignarPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </NotificationProvider>
  );
}
