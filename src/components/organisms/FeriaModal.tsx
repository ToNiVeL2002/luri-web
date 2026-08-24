import React, { useState } from 'react';
import { X, Store, FileText } from 'lucide-react';
import { Button } from '../atoms/Button';
import { Input } from '../atoms/Input';
import { Textarea } from '../atoms/Textarea';
import { FormField } from '../molecules/FormField';
import type { NewFeria } from '../../types/database.types';

export interface FeriaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: NewFeria) => Promise<boolean>;
}

export const FeriaModal: React.FC<FeriaModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!nombre.trim()) newErrors.nombre = 'El nombre de la feria es obligatorio';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    const success = await onSubmit({
      nombre: nombre.trim(),
      descripcion: descripcion.trim() || null,
    });

    setLoading(false);
    if (success) {
      setNombre('');
      setDescripcion('');
      setErrors({});
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 flex flex-col gap-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-50 text-[#671F8D]">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Nueva Feria</h3>
              <p className="text-xs text-slate-500">Registrar un nuevo evento o espacio ferial</p>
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
          <FormField
            label="Nombre del Evento / Feria"
            id="nombre"
            required
            error={errors.nombre}
          >
            <Input
              id="nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Feria de Mujeres Emprendedoras La Paz"
              hasError={Boolean(errors.nombre)}
              leftIcon={<Store className="w-4 h-4" />}
            />
          </FormField>

          <FormField
            label="Descripción o Ubicación"
            id="descripcion"
            hint="Detalles adicionales, lugar, fecha estimada o instrucciones"
          >
            <Textarea
              id="descripcion"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Ej. Plaza Mayor de San Francisco, stands de artesanía y repostería..."
              rows={3}
            />
          </FormField>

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
              variant="primary"
              loading={loading}
              icon={<FileText className="w-4 h-4" />}
            >
              Crear Feria
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
