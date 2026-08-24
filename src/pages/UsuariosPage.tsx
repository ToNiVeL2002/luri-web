import React, { useState } from 'react';
import { useUsuarios } from '../hooks/useUsuarios';
import { UserTable } from '../components/organisms/UserTable';
import { UserModal } from '../components/organisms/UserModal';
import { Button } from '../components/atoms/Button';
import { UserPlus, Users } from 'lucide-react';

export const UsuariosPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const {
    usuarios,
    loading,
    actionLoadingId,
    createUsuario,
    toggleUsuarioHabilitado,
  } = useUsuarios();

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#671F8D] uppercase tracking-wider mb-1">
            <Users className="w-4 h-4" />
            <span>Directorio Central</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight m-0">
            Gestión de Usuarios
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Administra los feriantes y emprendedores registrados en la base de datos (<code className="text-xs bg-slate-100 px-1 py-0.5 rounded text-slate-700">cat_usuarios</code>).
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={() => setIsModalOpen(true)}
          icon={<UserPlus className="w-4 h-4" />}
          className="self-start sm:self-auto"
        >
          Nuevo Usuario
        </Button>
      </div>

      {/* Table */}
      <UserTable
        usuarios={usuarios}
        loading={loading}
        actionLoadingId={actionLoadingId}
        onToggleStatus={toggleUsuarioHabilitado}
        onOpenCreateModal={() => setIsModalOpen(true)}
      />

      {/* Create Modal */}
      <UserModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={createUsuario}
      />
    </div>
  );
};
