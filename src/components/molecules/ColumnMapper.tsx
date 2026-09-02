import React from 'react';
import { Columns3, Tag, CheckCircle2, AlertCircle } from 'lucide-react';
import { Select } from '../atoms/Select';
import { Input } from '../atoms/Input';
import type { ColumnMapping } from '../../types/database.types';

export interface ColumnMapperProps {
  headers: string[];
  mapping: ColumnMapping;
  defaultCategoria: string;
  onMappingChange: (newMapping: ColumnMapping) => void;
  onDefaultCategoriaChange: (cat: string) => void;
  disabled?: boolean;
}

export const ColumnMapper: React.FC<ColumnMapperProps> = ({
  headers,
  mapping,
  defaultCategoria,
  onMappingChange,
  onDefaultCategoriaChange,
  disabled = false,
}) => {
  const handleSelectChange = (key: keyof ColumnMapping, val: string) => {
    onMappingChange({
      ...mapping,
      [key]: val,
    });
  };

  const isNombreMissing = !mapping.nombreCol;

  return (
    <div className="block w-full space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <Columns3 className="w-5 h-5 text-[#671F8D]" />
          <h4 className="text-sm font-bold text-slate-800">
            Mapeo de Columnas del Excel
          </h4>
        </div>
        <span className="text-xs text-slate-500">
          {headers.length} columnas detectadas
        </span>
      </div>

      <p className="text-xs text-slate-500 leading-relaxed">
        Indica a qué campo del sistema corresponde cada columna de tu archivo. Si una fila no tiene categoría, se usará la categoría por defecto.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Nombre del Producto (Obligatorio) */}
        <div className="block bg-slate-50/70 p-3.5 rounded-xl border border-slate-200/80">
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <span>Nombre del Producto</span>
              <span className="text-rose-500">*</span>
            </label>
            {isNombreMissing && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600">
                <AlertCircle className="w-3.5 h-3.5" /> Requerido
              </span>
            )}
          </div>
          <Select
            value={mapping.nombreCol}
            onChange={(e) => handleSelectChange('nombreCol', e.target.value)}
            hasError={isNombreMissing}
            disabled={disabled}
          >
            <option value="">-- Seleccionar Columna --</option>
            {headers.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </Select>
          <p className="text-[11px] text-slate-500 mt-1">
            Columna con el nombre o título del producto.
          </p>
        </div>

        {/* Categoría (Opcional/Mapeable) */}
        <div className="block bg-slate-50/70 p-3.5 rounded-xl border border-slate-200/80">
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-purple-600" />
              <span>Columna de Categoría</span>
            </label>
            {mapping.categoriaCol && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600">
                <CheckCircle2 className="w-3.5 h-3.5" /> Mapeada
              </span>
            )}
          </div>
          <Select
            value={mapping.categoriaCol}
            onChange={(e) => handleSelectChange('categoriaCol', e.target.value)}
            disabled={disabled}
          >
            <option value="">-- Sin columna (Usar categoría por defecto) --</option>
            {headers.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </Select>
          <p className="text-[11px] text-slate-500 mt-1">
            Si la categoría no existe en la base de datos, se creará automáticamente.
          </p>
        </div>

        {/* Estado / Habilitado */}
        <div className="block bg-slate-50/70 p-3.5 rounded-xl border border-slate-200/80">
          <label className="text-xs font-bold text-slate-700 block mb-1.5">
            Columna de Estado / Habilitado (Opcional)
          </label>
          <Select
            value={mapping.habilitadoCol || ''}
            onChange={(e) => handleSelectChange('habilitadoCol', e.target.value)}
            disabled={disabled}
          >
            <option value="">-- Todos habilitados por defecto (Activo) --</option>
            {headers.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </Select>
          <p className="text-[11px] text-slate-500 mt-1">
            Valores reconocidos como inactivo: "no", "0", "inactivo", "false".
          </p>
        </div>

        {/* Categoría de Respaldo */}
        <div className="block bg-slate-50/70 p-3.5 rounded-xl border border-slate-200/80">
          <label className="text-xs font-bold text-slate-700 block mb-1.5">
            Categoría por Defecto
          </label>
          <Input
            type="text"
            value={defaultCategoria}
            onChange={(e) => onDefaultCategoriaChange(e.target.value)}
            placeholder="Ej: General, Artesanía, Alimentos..."
            disabled={disabled}
          />
          <p className="text-[11px] text-slate-500 mt-1">
            Se asignará cuando una celda de categoría esté vacía.
          </p>
        </div>
      </div>
    </div>
  );
};
