import React, { useState, useEffect, useMemo } from 'react';
import { X, UserPlus, Search, Check } from 'lucide-react';
import { Button } from '../atoms/Button';
import { FormField } from '../molecules/FormField';
import type { Feria, Usuario, NewAsignacion } from '../../types/database.types';
import { Badge } from '../atoms/Badge';

export interface AssignModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: NewAsignacion) => Promise<boolean>;
  ferias: Feria[];
  usuarios: Usuario[];
  defaultFeriaId?: number | null;
}

export const AssignModal: React.FC<AssignModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  ferias,
  usuarios,
  defaultFeriaId,
}) => {
  const [selectedFeriaId, setSelectedFeriaId] = useState<number | ''>('');
  const [selectedUsuarioId, setSelectedUsuarioId] = useState<number | ''>('');
  const [userSearch, setUserSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (defaultFeriaId) {
      setSelectedFeriaId(defaultFeriaId);
    } else if (ferias.length > 0 && selectedFeriaId === '') {
      setSelectedFeriaId(ferias[0].id_feria);
    }
  }, [defaultFeriaId, ferias, isOpen]);

  const enabledUsuarios = useMemo(() => {
    return usuarios.filter((u) => u.is_habilitado);
  }, [usuarios]);

  const filteredUsuarios = useMemo(() => {
    if (!userSearch.trim()) return enabledUsuarios.slice(0, 10);
    return enabledUsuarios
      .filter((u) => {
        const query = userSearch.toLowerCase();
        return (
          u.nombre.toLowerCase().includes(query) ||
          u.apellido.toLowerCase().includes(query) ||
          u.celular.includes(query)
        );
      })
      .slice(0, 15);
  }, [enabledUsuarios, userSearch]);

  if (!isOpen) return null;

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!selectedFeriaId) newErrors.feria = 'Debes seleccionar una feria';
    if (!selectedUsuarioId) newErrors.usuario = 'Debes seleccionar un usuario';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    const success = await onSubmit({
      id_feria: Number(selectedFeriaId),
      id_usuario: Number(selectedUsuarioId),
      is_activo: true,
    });

    setLoading(false);
    if (success) {
      setSelectedUsuarioId('');
      setUserSearch('');
      setErrors({});
      onClose();
    }
  };

  const selectedUserObj = usuarios.find((u) => u.id_usuario === selectedUsuarioId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 flex flex-col gap-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-50 text-[#671F8D]">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Vincular a Feria</h3>
              <p className="text-xs text-slate-500">Asignar un usuario habilitado a una feria activa</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Feria Selection */}
          <FormField
            label="Feria de Destino"
            id="feria"
            required
            error={errors.feria}
          >
            <div className="relative">
              <select
                id="feria"
                value={selectedFeriaId}
                onChange={(e) => setSelectedFeriaId(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:border-[#671F8D] focus:ring-[#671F8D]/15 cursor-pointer"
              >
                {ferias.map((f) => (
                  <option key={f.id_feria} value={f.id_feria}>
                    {f.nombre}
                  </option>
                ))}
              </select>
            </div>
          </FormField>

          {/* User Selection */}
          <div className="flex flex-col gap-2">
            <FormField
              label="Seleccionar Usuario / Feriante"
              required
              error={errors.usuario}
              hint="Solo se muestran usuarios habilitados"
            >
              <div className="relative">
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Buscar por nombre o celular..."
                  className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3.5 py-2 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:border-[#671F8D] focus:ring-[#671F8D]/15"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              </div>
            </FormField>

            {/* User List */}
            <div className="border border-slate-200 rounded-xl max-h-48 overflow-y-auto divide-y divide-slate-100 bg-[#FDFCF7]/30">
              {filteredUsuarios.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-500">
                  No se encontraron usuarios habilitados coincidentes.
                </div>
              ) : (
                filteredUsuarios.map((u) => {
                  const isSelected = selectedUsuarioId === u.id_usuario;
                  return (
                    <div
                      key={u.id_usuario}
                      onClick={() => {
                        setSelectedUsuarioId(u.id_usuario);
                        setErrors((prev) => ({ ...prev, usuario: '' }));
                      }}
                      className={`p-2.5 flex items-center justify-between cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-purple-100/70 text-[#671F8D]'
                          : 'hover:bg-purple-50/50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-[#671F8D] text-white'
                              : 'bg-purple-50 text-[#671F8D]'
                          }`}
                        >
                          {u.nombre.charAt(0)}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-xs font-bold truncate text-slate-900">
                            {u.nombre} {u.apellido}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            Cel: {u.celular}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {u.is_femenino === true && (
                          <Badge variant="purple" size="sm">
                            Emprendedora
                          </Badge>
                        )}
                        {isSelected && (
                          <div className="w-5 h-5 rounded-full bg-[#671F8D] text-white flex items-center justify-center">
                            <Check className="w-3 h-3" />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {selectedUserObj && (
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center justify-between">
                <span>
                  Seleccionado: <strong>{selectedUserObj.nombre} {selectedUserObj.apellido}</strong> ({selectedUserObj.celular})
                </span>
                <Badge variant="success" size="sm">Listo para vincular</Badge>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="secondary"
              loading={loading}
              icon={<UserPlus className="w-4 h-4" />}
            >
              Vincular Feriante
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
