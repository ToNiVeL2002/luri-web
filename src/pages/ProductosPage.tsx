import React, { useState } from 'react';
import {
  FileSpreadsheet,
  RefreshCw,
  Package,
  CheckCircle2,
  Layers,
  Users,
} from 'lucide-react';
import { Button } from '../components/atoms/Button';
import { StatCard } from '../components/molecules/StatCard';
import { ProductTable } from '../components/organisms/ProductTable';
import { ProductImportModal } from '../components/organisms/ProductImportModal';
import { useProductos } from '../hooks/useProductos';
import { useUsuarios } from '../hooks/useUsuarios';

export const ProductosPage: React.FC = () => {
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const { usuarios } = useUsuarios();
  const {
    productos,
    categorias,
    loading,
    fetchProductos,
    fetchCategorias,
    importarProductos,
    toggleProductoHabilitado,
  } = useProductos();

  // Métricas calculadas
  const totalProductos = productos.length;
  const activos = productos.filter((p) => p.is_habilitado).length;
  const inactivos = totalProductos - activos;
  const porcentajeActivos = totalProductos > 0 ? Math.round((activos / totalProductos) * 100) : 0;
  const totalCategorias = categorias.length;
  const categoriasEnUso = new Set(productos.map((p) => p.id_categoria)).size;
  const emprendedoresConCatalogo = new Set(productos.map((p) => p.id_usuario)).size;

  const handleRefresh = async () => {
    await Promise.all([fetchProductos(), fetchCategorias()]);
  };

  return (
    <div className="block w-full space-y-6">
      {/* Header Principal */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Catálogo de Productos
          </h1>
          <p className="text-sm text-slate-500">
            Gestión y carga masiva de productos de emprendedores desde Excel
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            icon={<RefreshCw className="w-4 h-4" />}
          >
            Actualizar
          </Button>

          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={() => setIsImportModalOpen(true)}
            icon={<FileSpreadsheet className="w-4 h-4" />}
          >
            Cargar Excel
          </Button>
        </div>
      </div>

      {/* Tarjetas Informativas de Métricas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <StatCard
          title="Total Productos"
          value={loading ? '...' : totalProductos}
          subtitle="Registrados en la base de datos"
          icon={<Package className="w-6 h-6" />}
          variant="purple"
        />

        <StatCard
          title="Productos Habilitados"
          value={loading ? '...' : activos}
          subtitle={`${inactivos} productos inactivos`}
          icon={<CheckCircle2 className="w-6 h-6" />}
          variant="green"
          badge={{
            text: `${porcentajeActivos}% activos`,
            variant: 'success',
          }}
        />

        <StatCard
          title="Categorías"
          value={loading ? '...' : totalCategorias}
          subtitle={`${categoriasEnUso} con productos asignados`}
          icon={<Layers className="w-6 h-6" />}
          variant="purple"
          badge={{
            text: `${categoriasEnUso} en uso`,
            variant: 'purple',
          }}
        />

        <StatCard
          title="Emprendedores"
          value={loading ? '...' : emprendedoresConCatalogo}
          subtitle={`De ${usuarios.length} registrados`}
          icon={<Users className="w-6 h-6" />}
          variant="green"
          badge={{
            text: 'Con Catálogo',
            variant: 'success',
          }}
        />
      </div>

      {/* Tabla de Productos con Búsqueda y Filtros */}
      <ProductTable
        productos={productos}
        categorias={categorias}
        usuarios={usuarios}
        loading={loading}
        onToggleHabilitado={toggleProductoHabilitado}
      />

      {/* Modal de Importación */}
      <ProductImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        usuarios={usuarios}
        categorias={categorias}
        onImport={importarProductos}
      />
    </div>
  );
};
