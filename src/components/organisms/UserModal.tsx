import React, { useState } from 'react';
import { X, User, Phone, Sparkles } from 'lucide-react';
import { Button } from '../atoms/Button';
import { Input } from '../atoms/Input';
import { Select } from '../atoms/Select';
import { Switch } from '../atoms/Switch';
import { FormField } from '../molecules/FormField';
import type { NewUsuario } from '../../types/database.types';

export interface UserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: NewUsuario) => Promise<boolean>;
}

export const UserModal: React.FC<UserModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [celular, setCelular] = useState('');
  const [genero, setGenero] = useState<'female' | 'male' | 'none'>('female');
  const [isHabilitado, setIsHabilitado] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!nombre.trim()) newErrors.nombre = 'El nombre es obligatorio';
    if (!apellido.trim()) newErrors.apellido = 'El apellido es obligatorio';
    if (!celular.trim()) {
      newErrors.celular = 'El celular es obligatorio';
    } else if (celular.trim().length < 7) {
      newErrors.celular = 'Ingresa un número de celular válido';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    const success = await onSubmit({
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      celular: celular.trim(),
      is_habilitado: isHabilitado,
      is_femenino: genero === 'female' ? true : genero === 'male' ? false : null,
    });

    setLoading(false);
    if (success) {
      // Reset form and close
      setNombre('');
      setApellido('');
      setCelular('');
      setGenero('female');
      setIsHabilitado(true);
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
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Nuevo Usuario</h3>
              <p className="text-xs text-slate-500">Registrar un nuevo miembro o feriante</p>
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <FormField
              label="Nombre"
              id="nombre"
              required
              error={errors.nombre}
            >
              <Input
                id="nombre"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. María"
                hasError={Boolean(errors.nombre)}
                leftIcon={<User className="w-4 h-4" />}
              />
            </FormField>

            <FormField
              label="Apellido"
              id="apellido"
              required
              error={errors.apellido}
            >
              <Input
                id="apellido"
                value={apellido}
                onChange={(e) => setApellido(e.target.value)}
                placeholder="Ej. Quispe"
                hasError={Boolean(errors.apellido)}
              />
            </FormField>
          </div>

          <FormField
            label="Celular"
            id="celular"
            required
            hint="Identificador único para autenticación sin contraseña"
            error={errors.celular}
          >
            <Input
              id="celular"
              type="tel"
              value={celular}
              onChange={(e) => setCelular(e.target.value)}
              placeholder="Ej. 76543210"
              hasError={Boolean(errors.celular)}
              leftIcon={<Phone className="w-4 h-4" />}
            />
          </FormField>

          <FormField
            label="Género"
            id="genero"
            hint="Identificación del perfil de emprendedora"
          >
            <Select
              id="genero"
              value={genero}
              onChange={(e) => setGenero(e.target.value as any)}
              options={[
                { value: 'female', label: 'Femenino (Mujer emprendedora)' },
                { value: 'male', label: 'Masculino' },
              ]}
            />
          </FormField>

          <div className="p-3.5 rounded-xl bg-[#FDFCF7] border border-slate-200/80 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-slate-800">
                Estado inicial de la cuenta
              </span>
              <span className="text-[11px] text-slate-500">
                {isHabilitado ? 'Usuario habilitado para operar' : 'Usuario deshabilitado/bloqueado'}
              </span>
            </div>
            <Switch
              checked={isHabilitado}
              onChange={setIsHabilitado}
              activeColor="green"
            />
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
              variant="primary"
              loading={loading}
            >
              Guardar Usuario
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
