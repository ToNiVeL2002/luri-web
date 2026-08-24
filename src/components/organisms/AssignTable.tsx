import React, { useState, useMemo } from 'react';
import type { Asignacion, Feria } from '../../types/database.types';
import { SearchBar } from '../molecules/SearchBar';
import { StatusToggle } from '../molecules/StatusToggle';
import { ConfirmModal } from '../molecules/ConfirmModal';
import { Button } from '../atoms/Button';
import { Spinner } from '../atoms/Spinner';
import { Store, UserPlus, Phone, Calendar, Trash2, Filter } from 'lucide-react';

export interface AssignTableProps {
  asignaciones: Asignacion[];
  ferias: Feria[];
  selectedFeriaId: number | 'all';
  onSelectFeria: (id: number | 'all') => void;
  loading: boolean;
  actionLoadingId: number | null;
  onToggleStatus: (id: number, currentStatus: boolean) => Promise<boolean>;
  onDeleteAsignacion: (id: number) => Promise<boolean>;
  onOpenAssignModal: () => void;
}

export const AssignTable: React.FC<AssignTableProps> = ({
  asignaciones,
  ferias,
  selectedFeriaId,
  onSelectFeria,
  loading,
  actionLoadingId,
  onToggleStatus,
  onDeleteAsignacion,
  onOpenAssignModal,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activityFilter, setActivityFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [itemToDelete, setItemToDelete] = useState<Asignacion | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filteredAsignaciones = useMemo(() => {
    return asignaciones.filter((a) => {
      const userName = `${a.cat_usuarios?.nombre || ''} ${a.cat_usuarios?.apellido || ''}`.toLowerCase();
      const userPhone = a.cat_usuarios?.celular || '';
      const feriaName = a.cat_feria?.nombre.toLowerCase() || '';

      const matchSearch =
        userName.includes(searchTerm.toLowerCase()) ||
        userPhone.includes(searchTerm) ||
        feriaName.includes(searchTerm.toLowerCase());

      const matchActivity =
        activityFilter === 'all' ||
        (activityFilter === 'active' && a.is_activo) ||
        (activityFilter === 'inactive' && !a.is_activo);

      return matchSearch && matchActivity;
    });
  }, [asignaciones, searchTerm, activityFilter]);

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-';
    try {
      const date = new Date(dateString);
      return new Intl.DateTimeFormat('es-BO', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(date);
    } catch {
      return dateString;
    }
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    setDeleting(true);
    const success = await onDeleteAsignacion(itemToDelete.id_agregar);
    setDeleting(false);
    if (success) {
      setItemToDelete(null);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden flex flex-col">
      {/* Filters Bar */}
      <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Feria Filter Dropdown */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={selectedFeriaId}
              onChange={(e) =>
                onSelectFeria(e.target.value === 'all' ? 'all' : Number(e.target.value))
              }
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:border-[#671F8D] focus:ring-[#671F8D]/15 cursor-pointer"
            >
              <option value="all">Todas las Ferias ({ferias.length})</option>
              {ferias.map((f) => (
                <option key={f.id_feria} value={f.id_feria}>
                  {f.nombre}
                </option>
              ))}
            </select>
          </div>

          <SearchBar
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Buscar por feriante o feria..."
            className="sm:max-w-xs"
          />
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-slate-100/80 rounded-xl self-start lg:self-auto text-xs font-semibold text-slate-600">
          <button
            type="button"
            onClick={() => setActivityFilter('all')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              activityFilter === 'all'
                ? 'bg-white text-[#671F8D] shadow-xs'
                : 'hover:text-slate-900'
            }`}
          >
            Todos ({asignaciones.length})
          </button>
          <button
            type="button"
            onClick={() => setActivityFilter('active')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              activityFilter === 'active'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'hover:text-slate-900'
            }`}
          >
            Activos ({asignaciones.filter((a) => a.is_activo).length})
          </button>
          <button
            type="button"
            onClick={() => setActivityFilter('inactive')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              activityFilter === 'inactive'
                ? 'bg-white text-rose-700 shadow-xs'
                : 'hover:text-slate-900'
            }`}
          >
            Inactivos ({asignaciones.filter((a) => !a.is_activo).length})
          </button>
        </div>
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto">
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-400">
            <Spinner size="lg" color="purple" />
            <p className="text-sm font-medium">Cargando asignaciones...</p>
          </div>
        ) : filteredAsignaciones.length === 0 ? (
          <div className="py-16 px-4 text-center flex flex-col items-center justify-center gap-3">
            <div className="p-4 rounded-2xl bg-purple-50 text-[#671F8D]">
              <Store className="w-8 h-8" />
            </div>
            <h4 className="text-base font-bold text-slate-800">
              No se encontraron asignaciones
            </h4>
            <p className="text-sm text-slate-500 max-w-sm">
              {searchTerm || activityFilter !== 'all' || selectedFeriaId !== 'all'
                ? 'No hay participantes que coincidan con los filtros seleccionados.'
                : 'Aún no has vinculado usuarios a ferias.'}
            </p>
            <Button
              variant="secondary"
              size="md"
              onClick={onOpenAssignModal}
              icon={<UserPlus className="w-4 h-4" />}
            >
              Vincular Feriante
            </Button>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4 sm:px-6">Feriante</th>
                <th className="py-3.5 px-4 sm:px-6">Feria Asignada</th>
                <th className="py-3.5 px-4 sm:px-6">Celular</th>
                <th className="py-3.5 px-4 sm:px-6">Fecha Asignación</th>
                <th className="py-3.5 px-4 sm:px-6 text-center">Participación</th>
                <th className="py-3.5 px-4 sm:px-6 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredAsignaciones.map((item) => (
                <tr
                  key={item.id_agregar}
                  className="hover:bg-purple-50/20 transition-colors group"
                >
                  <td className="py-4 px-4 sm:px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-purple-100 text-[#671F8D] font-bold text-xs flex items-center justify-center shrink-0 border border-purple-200/60">
                        {item.cat_usuarios?.nombre.charAt(0) || 'U'}
                        {item.cat_usuarios?.apellido.charAt(0) || ''}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-900 group-hover:text-[#671F8D] transition-colors">
                          {item.cat_usuarios?.nombre} {item.cat_usuarios?.apellido}
                        </span>
                        <span className="text-xs text-slate-400">
                          {item.cat_usuarios?.is_femenino === true
                            ? 'Mujer Emprendedora'
                            : 'Usuario'}
                        </span>
                      </div>
                    </div>
                  </td>

                  <td className="py-4 px-4 sm:px-6">
                    <div className="flex items-center gap-2">
                      <Store className="w-4 h-4 text-[#671F8D] shrink-0" />
                      <span className="font-medium text-slate-800">
                        {item.cat_feria?.nombre || `Feria #${item.id_feria}`}
                      </span>
                    </div>
                  </td>

                  <td className="py-4 px-4 sm:px-6">
                    <div className="inline-flex items-center gap-1.5 font-medium text-slate-700 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/60 text-xs">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      {item.cat_usuarios?.celular || '-'}
                    </div>
                  </td>

                  <td className="py-4 px-4 sm:px-6 text-xs text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {formatDate(item.fecre)}
                    </div>
                  </td>

                  <td className="py-4 px-4 sm:px-6 text-center">
                    <StatusToggle
                      checked={item.is_activo}
                      onChange={() => onToggleStatus(item.id_agregar, item.is_activo)}
                      loading={actionLoadingId === item.id_agregar}
                      activeLabel="Activo"
                      inactiveLabel="Inactivo"
                      activeColor="green"
                    />
                  </td>

                  <td className="py-4 px-4 sm:px-6 text-right">
                    <button
                      type="button"
                      onClick={() => setItemToDelete(item)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      title="Desvincular de la feria"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(itemToDelete)}
        onClose={() => setItemToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Desvincular Usuario de Feria"
        description={`¿Estás seguro de que deseas retirar a "${itemToDelete?.cat_usuarios?.nombre} ${itemToDelete?.cat_usuarios?.apellido}" de la feria "${itemToDelete?.cat_feria?.nombre}"?`}
        confirmText="Desvincular"
        variant="danger"
        loading={deleting}
      />
    </div>
  );
};
