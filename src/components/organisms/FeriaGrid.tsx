import React, { useState, useMemo } from 'react';
import type { FeriaWithStats } from '../../hooks/useFerias';
import { SearchBar } from '../molecules/SearchBar';
import { Badge } from '../atoms/Badge';
import { Button } from '../atoms/Button';
import { Spinner } from '../atoms/Spinner';
import { Store, Users, Calendar, ArrowRight, UserPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export interface FeriaGridProps {
  ferias: FeriaWithStats[];
  loading: boolean;
  onOpenCreateModal: () => void;
}

export const FeriaGrid: React.FC<FeriaGridProps> = ({
  ferias,
  loading,
  onOpenCreateModal,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const filteredFerias = useMemo(() => {
    return ferias.filter((f) => {
      const matchName = f.nombre.toLowerCase().includes(searchTerm.toLowerCase());
      const matchDesc = f.descripcion?.toLowerCase().includes(searchTerm.toLowerCase());
      return matchName || matchDesc;
    });
  }, [ferias, searchTerm]);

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
    <div className="flex flex-col gap-6">
      {/* Search Bar & Stats header */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <SearchBar
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="Buscar feria por nombre o descripción..."
        />

        <div className="text-xs text-slate-500 font-medium self-end sm:self-center">
          Total: <strong className="text-slate-800">{filteredFerias.length}</strong> ferias
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-400">
          <Spinner size="lg" color="purple" />
          <p className="text-sm font-medium">Cargando ferias...</p>
        </div>
      ) : filteredFerias.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center flex flex-col items-center justify-center gap-3">
          <div className="p-4 rounded-2xl bg-purple-50 text-[#671F8D]">
            <Store className="w-8 h-8" />
          </div>
          <h4 className="text-base font-bold text-slate-800">
            No se encontraron ferias
          </h4>
          <p className="text-sm text-slate-500 max-w-md">
            {searchTerm
              ? 'No hay ferias que coincidan con el término de búsqueda.'
              : 'Aún no se han registrado ferias en el sistema.'}
          </p>
          {searchTerm ? (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="text-xs font-semibold text-[#671F8D] hover:underline cursor-pointer"
            >
              Limpiar búsqueda
            </button>
          ) : (
            <Button
              variant="primary"
              size="md"
              onClick={onOpenCreateModal}
              icon={<Store className="w-4 h-4" />}
            >
              Crear primera feria
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredFerias.map((feria) => (
            <div
              key={feria.id_feria}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:border-[#671F8D]/40 hover:shadow-md transition-all duration-150 p-5 flex flex-col justify-between group"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="p-2.5 rounded-xl bg-purple-50 text-[#671F8D] border border-purple-100 group-hover:bg-[#671F8D] group-hover:text-white transition-colors">
                    <Store className="w-5 h-5" />
                  </div>
                  <Badge variant="neutral" size="sm">
                    ID: #{feria.id_feria}
                  </Badge>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-[#671F8D] transition-colors line-clamp-1">
                    {feria.nombre}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2 min-h-[32px]">
                    {feria.descripcion || 'Sin descripción adicional.'}
                  </p>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col gap-3">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <Users className="w-4 h-4 text-emerald-600" />
                    <span>
                      <strong className="text-slate-800">{feria.totalActivos ?? 0}</strong> activos /{' '}
                      {feria.totalAsignados ?? 0} total
                    </span>
                  </div>

                  <div className="flex items-center gap-1 text-slate-400 text-[11px]">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{formatDate(feria.fecre)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 text-xs"
                    onClick={() => navigate(`/asignaciones?feria=${feria.id_feria}`)}
                    icon={<UserPlus className="w-3.5 h-3.5 text-[#671F8D]" />}
                  >
                    Asignar Feriantes
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate(`/asignaciones?feria=${feria.id_feria}`)}
                    title="Ver participantes"
                  >
                    <ArrowRight className="w-4 h-4 text-[#671F8D]" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
