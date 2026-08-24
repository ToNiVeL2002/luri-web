import React, { useState } from 'react';
import { useFerias } from '../hooks/useFerias';
import { FeriaGrid } from '../components/organisms/FeriaGrid';
import { FeriaModal } from '../components/organisms/FeriaModal';
import { Button } from '../components/atoms/Button';
import { Plus, Store } from 'lucide-react';

export const FeriasPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { ferias, loading, createFeria } = useFerias();

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#671F8D] uppercase tracking-wider mb-1">
            <Store className="w-4 h-4" />
            <span>Eventos & Espacios</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight m-0">
            Gestión de Ferias
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Registra y consulta las ferias disponibles para ventas colectivas (<code className="text-xs bg-slate-100 px-1 py-0.5 rounded text-slate-700">cat_feria</code>).
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={() => setIsModalOpen(true)}
          icon={<Plus className="w-4 h-4" />}
          className="self-start sm:self-auto"
        >
          Nueva Feria
        </Button>
      </div>

      {/* Grid of Ferias */}
      <FeriaGrid
        ferias={ferias}
        loading={loading}
        onOpenCreateModal={() => setIsModalOpen(true)}
      />

      {/* Create Modal */}
      <FeriaModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={createFeria}
      />
    </div>
  );
};
