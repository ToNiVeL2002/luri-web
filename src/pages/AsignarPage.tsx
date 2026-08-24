import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useFerias } from '../hooks/useFerias';
import { useUsuarios } from '../hooks/useUsuarios';
import { useAsignaciones } from '../hooks/useAsignaciones';
import { AssignTable } from '../components/organisms/AssignTable';
import { AssignModal } from '../components/organisms/AssignModal';
import { Button } from '../components/atoms/Button';
import { UserPlus, HeartHandshake } from 'lucide-react';

export const AsignarPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawFeriaParam = searchParams.get('feria');
  const selectedFeriaId =
    rawFeriaParam && rawFeriaParam !== 'all' ? Number(rawFeriaParam) : 'all';

  const [isModalOpen, setIsModalOpen] = useState(false);

  const { ferias } = useFerias();
  const { usuarios } = useUsuarios();
  const {
    asignaciones,
    loading,
    actionLoadingId,
    assignUsuario,
    toggleAsignacionActiva,
    deleteAsignacion,
  } = useAsignaciones(selectedFeriaId);

  const handleSelectFeria = (id: number | 'all') => {
    if (id === 'all') {
      searchParams.delete('feria');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ feria: id.toString() });
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#671F8D] uppercase tracking-wider mb-1">
            <HeartHandshake className="w-4 h-4" />
            <span>Participación Ferial</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight m-0">
            Asignación a Ferias
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Vincula usuarios a ferias específicas y controla su estado de participación activa (<code className="text-xs bg-slate-100 px-1 py-0.5 rounded text-slate-700">ope_agregar</code>).
          </p>
        </div>

        <Button
          variant="secondary"
          size="md"
          onClick={() => setIsModalOpen(true)}
          icon={<UserPlus className="w-4 h-4" />}
          className="self-start sm:self-auto"
        >
          Vincular a Feria
        </Button>
      </div>

      {/* Table */}
      <AssignTable
        asignaciones={asignaciones}
        ferias={ferias}
        selectedFeriaId={selectedFeriaId}
        onSelectFeria={handleSelectFeria}
        loading={loading}
        actionLoadingId={actionLoadingId}
        onToggleStatus={toggleAsignacionActiva}
        onDeleteAsignacion={deleteAsignacion}
        onOpenAssignModal={() => setIsModalOpen(true)}
      />

      {/* Modal */}
      <AssignModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={assignUsuario}
        ferias={ferias}
        usuarios={usuarios}
        defaultFeriaId={typeof selectedFeriaId === 'number' ? selectedFeriaId : null}
      />
    </div>
  );
};
