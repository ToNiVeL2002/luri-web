import React, { useState, useMemo } from 'react';
import {
  Package,
  Layers,
  User,
  Search,
  Calendar,
} from 'lucide-react';
import { Spinner } from '../atoms/Spinner';
import { StatusToggle } from '../molecules/StatusToggle';
import type { Producto, Categoria, Usuario } from '../../types/database.types';

export interface ProductTableProps {
  productos: Producto[];
  categorias: Categoria[];
  usuarios: Usuario[];
  loading: boolean;
  onToggleHabilitado?: (id_producto: number, currentStatus: boolean) => Promise<boolean>;
}

export const ProductTable: React.FC<ProductTableProps> = ({
  productos,
  categorias,
  usuarios,
  loading,
  onToggleHabilitado,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategoriaId, setSelectedCategoriaId] = useState<string>('all');
  const [selectedUsuarioId, setSelectedUsuarioId] = useState<string>('all');
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const normalize = (text?: string | null) =>
    (text || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();

  const filteredProductos = useMemo(() => {
    const term = normalize(searchTerm);

    return productos.filter((p) => {
      // Filtro por búsqueda
      if (term) {
        const prodName = normalize(p.nombre);
        const catName = normalize(p.nombre_categoria || p.cat_categorias?.nombre);
        const userName = normalize(
          `${p.cat_usuarios?.nombre || ''} ${p.cat_usuarios?.apellido || ''}`
        );
        const prodId = String(p.id_producto);

        const matches =
          prodName.includes(term) ||
          catName.includes(term) ||
          userName.includes(term) ||
          prodId.includes(term);

        if (!matches) return false;
      }

      // Filtro por categoría
      if (selectedCategoriaId !== 'all') {
        if (Number(p.id_categoria) !== Number(selectedCategoriaId)) return false;
      }

      // Filtro por usuario
      if (selectedUsuarioId !== 'all') {
        if (Number(p.id_usuario) !== Number(selectedUsuarioId)) return false;
      }

      return true;
    });
  }, [productos, searchTerm, selectedCategoriaId, selectedUsuarioId]);

  const handleToggle = async (id_producto: number, currentStatus: boolean) => {
    if (!onToggleHabilitado) return;
    try {
      setTogglingId(id_producto);
      await onToggleHabilitado(id_producto, currentStatus);
    } finally {
      setTogglingId(null);
    }
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '-';
    try {
      return new Date(dateStr).toLocaleDateString('es-ES', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="block w-full space-y-4">
      {/* Filtros de Búsqueda */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Buscador */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Buscar por producto, categoría o emprendedor..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-[#671F8D] focus:bg-white transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Filtro Emprendedor */}
          <select
            value={selectedUsuarioId}
            onChange={(e) => setSelectedUsuarioId(e.target.value)}
            className="px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:border-[#671F8D] cursor-pointer"
          >
            <option value="all">Todos los Emprendedores</option>
            {usuarios.map((u) => (
              <option key={u.id_usuario} value={u.id_usuario}>
                {u.nombre} {u.apellido}
              </option>
            ))}
          </select>

          {/* Filtro Categoría */}
          <select
            value={selectedCategoriaId}
            onChange={(e) => setSelectedCategoriaId(e.target.value)}
            className="px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:border-[#671F8D] cursor-pointer"
          >
            <option value="all">Todas las Categorías</option>
            {categorias.map((c) => (
              <option key={c.id_categoria} value={c.id_categoria}>
                {c.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabla de Productos */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 flex flex-col items-center justify-center space-y-3">
            <Spinner size="lg" />
            <p className="text-sm font-medium text-slate-500">Cargando catálogo de productos...</p>
          </div>
        ) : filteredProductos.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="p-3 bg-purple-50 text-[#671F8D] rounded-2xl w-12 h-12 flex items-center justify-center mx-auto">
              <Package className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-slate-800">
              No se encontraron productos
            </h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {searchTerm || selectedCategoriaId !== 'all' || selectedUsuarioId !== 'all'
                ? 'Intenta ajustar tus criterios de búsqueda o filtros.'
                : 'Aún no hay productos registrados. Haz clic en "Cargar Excel" para importar el catálogo de un emprendedor.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                <tr>
                  <th className="p-4">Producto</th>
                  <th className="p-4">Categoría</th>
                  <th className="p-4">Emprendedor</th>
                  <th className="p-4 text-center">Estado</th>
                  <th className="p-4 text-center">Registrado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredProductos.map((prod) => (
                  <tr
                    key={prod.id_producto}
                    className="hover:bg-slate-50/60 transition-colors"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-50 text-[#671F8D] rounded-xl shrink-0">
                          <Package className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-sm">
                            {prod.nombre}
                          </p>
                          <span className="text-[11px] text-slate-400">
                            ID #{prod.id_producto}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="p-4">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 text-slate-800 rounded-lg font-medium text-xs">
                        <Layers className="w-3.5 h-3.5 text-purple-600" />
                        <span>{prod.nombre_categoria || prod.cat_categorias?.nombre || 'General'}</span>
                      </div>
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-1.5 text-slate-800 font-medium">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        <span>
                          {prod.cat_usuarios
                            ? `${prod.cat_usuarios.nombre} ${prod.cat_usuarios.apellido}`
                            : `Usuario #${prod.id_usuario}`}
                        </span>
                      </div>
                    </td>

                    <td className="p-4 text-center">
                      <StatusToggle
                        checked={prod.is_habilitado}
                        onChange={() => handleToggle(prod.id_producto, prod.is_habilitado)}
                        loading={togglingId === prod.id_producto}
                        activeLabel="Habilitado"
                        inactiveLabel="Inactivo"
                      />
                    </td>

                    <td className="p-4 text-center text-slate-500">
                      <div className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        <span>{formatDate(prod.fecre)}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
