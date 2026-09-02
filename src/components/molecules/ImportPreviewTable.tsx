import React, { useState, useMemo } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Layers,
  Sparkles,
  CheckSquare,
  Square,
} from 'lucide-react';
import { Badge } from '../atoms/Badge';
import { Button } from '../atoms/Button';
import type { ParsedExcelRow, Categoria } from '../../types/database.types';

export interface ImportPreviewTableProps {
  rows: ParsedExcelRow[];
  existingCategories: Categoria[];
  onToggleRow: (index: number) => void;
  onToggleAll: (selectAll: boolean) => void;
}

export const ImportPreviewTable: React.FC<ImportPreviewTableProps> = ({
  rows,
  existingCategories,
  onToggleRow,
  onToggleAll,
}) => {
  const [filterType, setFilterType] = useState<'all' | 'valid' | 'invalid'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Set normalizado de categorías existentes
  const existingSet = useMemo(() => {
    return new Set(existingCategories.map((c) => c.nombre.trim().toLowerCase()));
  }, [existingCategories]);

  // Análisis de categorías
  const categoryStats = useMemo(() => {
    const selectedRows = rows.filter((r) => r.selected && r.isValid);
    const uniqueCats = Array.from(new Set(selectedRows.map((r) => r.categoria.trim())));
    const newCats = uniqueCats.filter((c) => !existingSet.has(c.toLowerCase()));
    const existingUsed = uniqueCats.filter((c) => existingSet.has(c.toLowerCase()));

    return {
      totalSelected: selectedRows.length,
      newCats,
      existingUsed,
    };
  }, [rows, existingSet]);

  // Filas filtradas para mostrar
  const filteredRows = useMemo(() => {
    return rows.filter((r) => {
      // Filtro de validez
      if (filterType === 'valid' && !r.isValid) return false;
      if (filterType === 'invalid' && r.isValid) return false;

      // Filtro de búsqueda
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        return (
          r.nombre.toLowerCase().includes(term) ||
          r.categoria.toLowerCase().includes(term)
        );
      }

      return true;
    });
  }, [rows, filterType, searchTerm]);

  const allFilteredSelected =
    filteredRows.length > 0 && filteredRows.every((r) => r.selected);

  return (
    <div className="block w-full space-y-3.5">
      {/* Resumen Superior de Categorías y Métricas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="bg-purple-50/70 border border-purple-200/70 p-3 rounded-xl flex items-center gap-3">
          <div className="p-2 bg-[#671F8D] text-white rounded-lg shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-purple-900">Productos Seleccionados</p>
            <p className="text-lg font-black text-[#671F8D]">
              {categoryStats.totalSelected} / {rows.length}
            </p>
          </div>
        </div>

        <div className="bg-emerald-50/70 border border-emerald-200/70 p-3 rounded-xl flex items-center gap-3">
          <div className="p-2 bg-emerald-600 text-white rounded-lg shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-emerald-900">Categorías Existentes</p>
            <p className="text-lg font-black text-emerald-700">
              {categoryStats.existingUsed.length}
            </p>
          </div>
        </div>

        <div className="bg-amber-50/70 border border-amber-200/70 p-3 rounded-xl flex items-center gap-3">
          <div className="p-2 bg-amber-500 text-white rounded-lg shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-amber-900">Nuevas a Crear</p>
            <p className="text-lg font-black text-amber-700">
              {categoryStats.newCats.length}
            </p>
          </div>
        </div>
      </div>

      {categoryStats.newCats.length > 0 && (
        <div className="p-3 bg-amber-50/50 border border-amber-200/60 rounded-xl text-xs text-amber-900">
          <span className="font-bold">Categorías que se crearán automáticamente: </span>
          <span className="text-amber-800">
            {categoryStats.newCats.join(', ')}
          </span>
        </div>
      )}

      {/* Barra de Controles y Filtros */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-1">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onToggleAll(!allFilteredSelected)}
            icon={allFilteredSelected ? <Square className="w-3.5 h-3.5" /> : <CheckSquare className="w-3.5 h-3.5" />}
          >
            {allFilteredSelected ? 'Deseleccionar todo' : 'Seleccionar todo'}
          </Button>

          <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs">
            <button
              type="button"
              onClick={() => setFilterType('all')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                filterType === 'all'
                  ? 'bg-white text-slate-800 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Todos ({rows.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterType('valid')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                filterType === 'valid'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-500 hover:text-emerald-700'
              }`}
            >
              Válidos ({rows.filter((r) => r.isValid).length})
            </button>
            <button
              type="button"
              onClick={() => setFilterType('invalid')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                filterType === 'invalid'
                  ? 'bg-white text-rose-700 shadow-xs'
                  : 'text-slate-500 hover:text-rose-700'
              }`}
            >
              Con errores ({rows.filter((r) => !r.isValid).length})
            </button>
          </div>
        </div>

        <div className="w-full sm:w-64">
          <input
            type="text"
            placeholder="Filtrar por texto..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#671F8D]"
          />
        </div>
      </div>

      {/* Tabla de Filas */}
      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-xs">
        <div className="max-h-72 overflow-y-auto overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 z-10 text-slate-600 font-bold uppercase tracking-wider">
              <tr>
                <th className="p-3 w-10 text-center">#</th>
                <th className="p-3">Nombre del Producto</th>
                <th className="p-3">Categoría</th>
                <th className="p-3 w-28 text-center">Estado</th>
                <th className="p-3 w-32 text-center">Validación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-slate-400">
                    No hay filas que coincidan con los filtros aplicados.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => {
                  const isNewCat = !existingSet.has(row.categoria.trim().toLowerCase());
                  return (
                    <tr
                      key={row.index}
                      onClick={() => onToggleRow(row.index)}
                      className={`hover:bg-purple-50/40 cursor-pointer transition-colors ${
                        !row.selected ? 'opacity-45 bg-slate-50/50' : ''
                      } ${!row.isValid ? 'bg-rose-50/30' : ''}`}
                    >
                      <td
                        className="p-3 text-center"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={row.selected}
                          onChange={() => onToggleRow(row.index)}
                          className="rounded text-[#671F8D] focus:ring-[#671F8D] cursor-pointer"
                        />
                      </td>
                      <td className="p-3 font-semibold text-slate-900">
                        {row.nombre || (
                          <span className="text-rose-500 italic font-normal">
                            (Sin nombre)
                          </span>
                        )}
                      </td>
                      <td className="p-3">
                        <div className="inline-flex items-center gap-1.5">
                          <span>{row.categoria}</span>
                          {isNewCat ? (
                            <Badge variant="warning" size="sm">
                              Nueva
                            </Badge>
                          ) : (
                            <Badge variant="success" size="sm">
                              Existente
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="p-3 text-center">
                        <Badge
                          variant={row.is_habilitado ? 'success' : 'neutral'}
                          size="sm"
                        >
                          {row.is_habilitado ? 'Habilitado' : 'Inactivo'}
                        </Badge>
                      </td>
                      <td className="p-3 text-center">
                        {row.isValid ? (
                          <span className="inline-flex items-center gap-1 text-emerald-600 font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Válido
                          </span>
                        ) : (
                          <span
                            className="inline-flex items-center gap-1 text-rose-600 font-medium"
                            title={row.errors.join(', ')}
                          >
                            <AlertTriangle className="w-3.5 h-3.5" /> {row.errors[0]}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
