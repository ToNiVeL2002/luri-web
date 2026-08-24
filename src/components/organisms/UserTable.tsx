import React, { useState, useMemo } from 'react';
import type { Usuario } from '../../types/database.types';
import { SearchBar } from '../molecules/SearchBar';
import { StatusToggle } from '../molecules/StatusToggle';
import { Badge } from '../atoms/Badge';
import { Spinner } from '../atoms/Spinner';
import { Users, Phone, Calendar, UserCheck } from 'lucide-react';

export interface UserTableProps {
  usuarios: Usuario[];
  loading: boolean;
  actionLoadingId: number | null;
  onToggleStatus: (id: number, currentStatus: boolean) => Promise<boolean>;
  onOpenCreateModal: () => void;
}

export const UserTable: React.FC<UserTableProps> = ({
  usuarios,
  loading,
  actionLoadingId,
  onToggleStatus,
  onOpenCreateModal,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'enabled' | 'disabled'>('all');

  const filteredUsuarios = useMemo(() => {
    return usuarios.filter((u) => {
      const matchSearch =
        u.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.apellido.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.celular.toLowerCase().includes(searchTerm.toLowerCase());

      const matchStatus =
        statusFilter === 'all' ||
        (statusFilter === 'enabled' && u.is_habilitado) ||
        (statusFilter === 'disabled' && !u.is_habilitado);

      return matchSearch && matchStatus;
    });
  }, [usuarios, searchTerm, statusFilter]);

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

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden flex flex-col">
      {/* Header Filters */}
      <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <SearchBar
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="Buscar por nombre, apellido o celular..."
        />

        <div className="flex items-center gap-1.5 p-1 bg-slate-100/80 rounded-xl self-start sm:self-auto text-xs font-semibold text-slate-600">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              statusFilter === 'all'
                ? 'bg-white text-[#671F8D] shadow-xs'
                : 'hover:text-slate-900'
            }`}
          >
            Todos ({usuarios.length})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('enabled')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              statusFilter === 'enabled'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'hover:text-slate-900'
            }`}
          >
            Habilitados ({usuarios.filter((u) => u.is_habilitado).length})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('disabled')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              statusFilter === 'disabled'
                ? 'bg-white text-rose-700 shadow-xs'
                : 'hover:text-slate-900'
            }`}
          >
            Deshabilitados ({usuarios.filter((u) => !u.is_habilitado).length})
          </button>
        </div>
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto">
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-400">
            <Spinner size="lg" color="purple" />
            <p className="text-sm font-medium">Cargando usuarios de Supabase...</p>
          </div>
        ) : filteredUsuarios.length === 0 ? (
          <div className="py-16 px-4 text-center flex flex-col items-center justify-center gap-3">
            <div className="p-4 rounded-2xl bg-purple-50 text-[#671F8D]">
              <Users className="w-8 h-8" />
            </div>
            <h4 className="text-base font-bold text-slate-800">
              No se encontraron usuarios
            </h4>
            <p className="text-sm text-slate-500 max-w-sm">
              {searchTerm || statusFilter !== 'all'
                ? 'No hay usuarios que coincidan con los filtros aplicados.'
                : 'Aún no hay usuarios registrados en el catálogo de LURi.'}
            </p>
            {searchTerm || statusFilter !== 'all' ? (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('all');
                }}
                className="text-xs font-semibold text-[#671F8D] hover:underline cursor-pointer"
              >
                Limpiar filtros
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenCreateModal}
                className="mt-2 text-xs font-semibold text-white bg-[#671F8D] px-4 py-2 rounded-xl hover:bg-[#551975] cursor-pointer"
              >
                Crear primer usuario
              </button>
            )}
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4 sm:px-6">Usuario</th>
                <th className="py-3.5 px-4 sm:px-6">Celular</th>
                <th className="py-3.5 px-4 sm:px-6">Perfil</th>
                <th className="py-3.5 px-4 sm:px-6">Fecha Registro</th>
                <th className="py-3.5 px-4 sm:px-6 text-right">Estado / Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredUsuarios.map((u) => (
                <tr
                  key={u.id_usuario}
                  className="hover:bg-purple-50/20 transition-colors group"
                >
                  <td className="py-4 px-4 sm:px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-purple-100 text-[#671F8D] font-bold text-xs flex items-center justify-center shrink-0 border border-purple-200/60">
                        {u.nombre.charAt(0)}
                        {u.apellido.charAt(0)}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-900 group-hover:text-[#671F8D] transition-colors">
                          {u.nombre} {u.apellido}
                        </span>
                        <span className="text-xs text-slate-400 font-mono">
                          ID: #{u.id_usuario}
                        </span>
                      </div>
                    </div>
                  </td>

                  <td className="py-4 px-4 sm:px-6">
                    <div className="inline-flex items-center gap-1.5 font-medium text-slate-700 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/60 text-xs">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      {u.celular}
                    </div>
                  </td>

                  <td className="py-4 px-4 sm:px-6">
                    {u.is_femenino === true ? (
                      <Badge variant="purple" size="sm">
                        Mujer Emprendedora
                      </Badge>
                    ) : u.is_femenino === false ? (
                      <Badge variant="neutral" size="sm">
                        Masculino
                      </Badge>
                    ) : (
                      <Badge variant="neutral" size="sm">
                        General
                      </Badge>
                    )}
                  </td>

                  <td className="py-4 px-4 sm:px-6 text-xs text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {formatDate(u.fecre)}
                    </div>
                  </td>

                  <td className="py-4 px-4 sm:px-6 text-right">
                    <StatusToggle
                      checked={u.is_habilitado}
                      onChange={() => onToggleStatus(u.id_usuario, u.is_habilitado)}
                      loading={actionLoadingId === u.id_usuario}
                      activeLabel="Habilitado"
                      inactiveLabel="Inactivo"
                      activeColor="green"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Table Footer Summary */}
      {!loading && filteredUsuarios.length > 0 && (
        <div className="p-4 border-t border-slate-100 bg-[#FDFCF7]/60 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-emerald-600" />
            <span>
              Mostrando <strong>{filteredUsuarios.length}</strong> de{' '}
              <strong>{usuarios.length}</strong> usuarios registrados
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
