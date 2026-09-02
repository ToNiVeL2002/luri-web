import React, { useState, useEffect } from 'react';
import {
  X,
  FileSpreadsheet,
  User,
  ArrowRight,
  ArrowLeft,
  Upload,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Package,
} from 'lucide-react';
import { Button } from '../atoms/Button';
import { Select } from '../atoms/Select';
import { ExcelDropzone } from '../molecules/ExcelDropzone';
import { ColumnMapper } from '../molecules/ColumnMapper';
import { ImportPreviewTable } from '../molecules/ImportPreviewTable';
import {
  readExcelFile,
  suggestColumnMapping,
  parseRowsWithMapping,
  type ExcelWorkbookInfo,
} from '../../lib/excelParser';
import type {
  Usuario,
  Categoria,
  ColumnMapping,
  ParsedExcelRow,
} from '../../types/database.types';
import type { ImportProgress, ImportResultReport } from '../../hooks/useProductos';

export interface ProductImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  usuarios: Usuario[];
  categorias: Categoria[];
  onImport: (
    idUsuario: number,
    rows: ParsedExcelRow[],
    onProgress: (prog: ImportProgress) => void
  ) => Promise<ImportResultReport>;
  defaultUserId?: number | null;
}

export const ProductImportModal: React.FC<ProductImportModalProps> = ({
  isOpen,
  onClose,
  usuarios,
  categorias,
  onImport,
  defaultUserId = null,
}) => {
  // Pasos: 1 = Emprendedor & Archivo, 2 = Mapeo, 3 = Vista Previa, 4 = Carga
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [selectedUserId, setSelectedUserId] = useState<number | ''>(defaultUserId || '');

  // Estado del Archivo Excel
  const [file, setFile] = useState<File | null>(null);
  const [workbookInfo, setWorkbookInfo] = useState<ExcelWorkbookInfo | null>(null);
  const [fileLoading, setFileLoading] = useState<boolean>(false);
  const [fileError, setFileError] = useState<string | null>(null);

  // Mapeo de Columnas
  const [mapping, setMapping] = useState<ColumnMapping>({
    nombreCol: '',
    categoriaCol: '',
    habilitadoCol: '',
  });
  const [defaultCategoria, setDefaultCategoria] = useState<string>('General');

  // Filas Parseadas
  const [parsedRows, setParsedRows] = useState<ParsedExcelRow[]>([]);

  // Progreso de Importación y Reporte
  const [isImporting, setIsImporting] = useState<boolean>(false);
  const [importProgress, setImportProgress] = useState<ImportProgress>({
    current: 0,
    total: 0,
    phase: 'categories',
    statusText: '',
  });
  const [importReport, setImportReport] = useState<ImportResultReport | null>(null);

  useEffect(() => {
    if (defaultUserId) {
      setSelectedUserId(defaultUserId);
    }
  }, [defaultUserId]);

  if (!isOpen) return null;

  const handleReset = () => {
    setCurrentStep(1);
    setFile(null);
    setWorkbookInfo(null);
    setFileError(null);
    setParsedRows([]);
    setIsImporting(false);
    setImportReport(null);
  };

  const handleClose = () => {
    if (isImporting) return;
    handleReset();
    onClose();
  };

  const handleFileSelect = async (selectedFile: File) => {
    try {
      setFileLoading(true);
      setFileError(null);
      setFile(selectedFile);

      const info = await readExcelFile(selectedFile);
      setWorkbookInfo(info);

      // Sugerir mapeo automático basado en encabezados
      const suggested = suggestColumnMapping(info.headers);
      setMapping(suggested);
    } catch (err: any) {
      setFileError(err?.message || 'Error al leer el archivo Excel.');
      setFile(null);
      setWorkbookInfo(null);
    } finally {
      setFileLoading(false);
    }
  };

  const handleSheetChange = (newSheet: string) => {
    if (!workbookInfo || !file) return;
    try {
      setFileLoading(true);
      // Re-procesar para la hoja seleccionada
      readExcelFile(file).then((info) => {
        setWorkbookInfo({ ...info, activeSheet: newSheet });
        const suggested = suggestColumnMapping(info.headers);
        setMapping(suggested);
      });
    } catch (err: any) {
      setFileError(err?.message || 'Error al cambiar de hoja.');
    } finally {
      setFileLoading(false);
    }
  };

  const handleFileRemove = () => {
    setFile(null);
    setWorkbookInfo(null);
    setFileError(null);
  };

  // Navegar al paso 2
  const handleProceedToStep2 = () => {
    if (!selectedUserId || !workbookInfo) return;
    setCurrentStep(2);
  };

  // Navegar al paso 3 (Parsear y Validar)
  const handleProceedToStep3 = () => {
    if (!workbookInfo || !mapping.nombreCol) return;
    const rows = parseRowsWithMapping(
      workbookInfo.rawRows,
      mapping,
      defaultCategoria
    );
    setParsedRows(rows);
    setCurrentStep(3);
  };

  // Toggle fila individual en el paso 3
  const handleToggleRow = (index: number) => {
    setParsedRows((prev) =>
      prev.map((r) => (r.index === index ? { ...r, selected: !r.selected } : r))
    );
  };

  // Toggle todas las filas en el paso 3
  const handleToggleAll = (selectAll: boolean) => {
    setParsedRows((prev) =>
      prev.map((r) => (r.isValid ? { ...r, selected: selectAll } : r))
    );
  };

  // Ejecutar Importación en el paso 4
  const handleStartImport = async () => {
    if (!selectedUserId) return;
    setCurrentStep(4);
    setIsImporting(true);

    try {
      const report = await onImport(
        Number(selectedUserId),
        parsedRows,
        (progress) => {
          setImportProgress(progress);
        }
      );
      setImportReport(report);
    } catch (err) {
      console.error('Error al importar:', err);
    } finally {
      setIsImporting(false);
    }
  };

  const selectedUserObj = usuarios.find((u) => u.id_usuario === Number(selectedUserId));
  const validSelectedCount = parsedRows.filter((r) => r.selected && r.isValid).length;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-100 flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-purple-100 text-[#671F8D] rounded-xl">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Importar Productos desde Excel
              </h3>
              <p className="text-xs text-slate-500">
                Paso {currentStep} de 4 &bull;{' '}
                {currentStep === 1 && 'Selección de Emprendedor y Archivo'}
                {currentStep === 2 && 'Mapeo de Columnas'}
                {currentStep === 3 && 'Vista Previa y Validación'}
                {currentStep === 4 && 'Importación y Resultados'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isImporting}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer disabled:opacity-40"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stepper Indicator */}
        <div className="px-6 pt-4 pb-2 border-b border-slate-100 bg-white">
          <div className="flex items-center justify-between max-w-md mx-auto">
            {[1, 2, 3, 4].map((step) => {
              const isActive = currentStep === step;
              const isPassed = currentStep > step;
              return (
                <React.Fragment key={step}>
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                        isPassed
                          ? 'bg-emerald-600 text-white'
                          : isActive
                          ? 'bg-[#671F8D] text-white ring-4 ring-purple-100'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {isPassed ? <CheckCircle2 className="w-4 h-4" /> : step}
                    </div>
                  </div>
                  {step < 4 && (
                    <div
                      className={`flex-1 h-0.5 mx-2 transition-colors ${
                        currentStep > step ? 'bg-emerald-600' : 'bg-slate-200'
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {/* PASO 1: Emprendedor y Archivo */}
          {currentStep === 1 && (
            <div className="space-y-5">
              {/* Selección de Emprendedor */}
              <div className="block bg-slate-50/70 p-4 rounded-2xl border border-slate-200/70">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-2 mb-2">
                  <User className="w-4 h-4 text-[#671F8D]" />
                  <span>Emprendedor Dueño de los Productos</span>
                  <span className="text-rose-500">*</span>
                </label>
                <Select
                  value={selectedUserId}
                  onChange={(e) =>
                    setSelectedUserId(e.target.value ? Number(e.target.value) : '')
                  }
                >
                  <option value="">-- Selecciona el Emprendedor --</option>
                  {usuarios.map((u) => (
                    <option key={u.id_usuario} value={u.id_usuario}>
                      {u.nombre} {u.apellido} ({u.celular})
                    </option>
                  ))}
                </Select>
                <p className="text-[11px] text-slate-500 mt-1.5">
                  Los productos importados quedarán asociados al catálogo de este emprendedor.
                </p>
              </div>

              {/* Zona de Archivo Excel */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-2">
                  Archivo Excel o CSV con los Productos
                </label>
                <ExcelDropzone
                  file={file}
                  sheetNames={workbookInfo?.sheetNames || []}
                  activeSheet={workbookInfo?.activeSheet || ''}
                  onFileSelect={handleFileSelect}
                  onSheetChange={handleSheetChange}
                  onFileRemove={handleFileRemove}
                  disabled={fileLoading}
                />
              </div>

              {fileLoading && (
                <div className="flex items-center justify-center gap-2 p-4 text-sm text-[#671F8D]">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Leyendo hojas y encabezados del archivo...</span>
                </div>
              )}

              {fileError && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{fileError}</span>
                </div>
              )}
            </div>
          )}

          {/* PASO 2: Mapeo de Columnas */}
          {currentStep === 2 && workbookInfo && (
            <div className="space-y-4">
              <ColumnMapper
                headers={workbookInfo.headers}
                mapping={mapping}
                defaultCategoria={defaultCategoria}
                onMappingChange={setMapping}
                onDefaultCategoriaChange={setDefaultCategoria}
              />
            </div>
          )}

          {/* PASO 3: Previsualización y Validación */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-800">
                    Revisión de Productos a Importar
                  </h4>
                  <p className="text-xs text-slate-500">
                    Emprendedor destino:{' '}
                    <strong className="text-slate-800">
                      {selectedUserObj?.nombre} {selectedUserObj?.apellido}
                    </strong>
                  </p>
                </div>
              </div>

              <ImportPreviewTable
                rows={parsedRows}
                existingCategories={categorias}
                onToggleRow={handleToggleRow}
                onToggleAll={handleToggleAll}
              />
            </div>
          )}

          {/* PASO 4: Carga y Resultados */}
          {currentStep === 4 && (
            <div className="space-y-6 py-4">
              {isImporting ? (
                <div className="flex flex-col items-center justify-center text-center space-y-4 py-8">
                  <div className="p-4 bg-purple-50 text-[#671F8D] rounded-full">
                    <Loader2 className="w-10 h-10 animate-spin" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-slate-900">
                      Importando Catálogo de Productos
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">
                      {importProgress.statusText || 'Procesando registros...'}
                    </p>
                  </div>

                  {/* Barra de Progreso */}
                  <div className="w-full max-w-md bg-slate-100 rounded-full h-3 overflow-hidden border border-slate-200">
                    <div
                      className="bg-[#671F8D] h-full transition-all duration-300 rounded-full"
                      style={{
                        width: `${
                          importProgress.total > 0
                            ? Math.round((importProgress.current / importProgress.total) * 100)
                            : 10
                        }%`,
                      }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-slate-600">
                    {importProgress.current} de {importProgress.total} productos
                  </span>
                </div>
              ) : importReport ? (
                <div className="space-y-5">
                  <div className="text-center py-4">
                    <div className="inline-flex p-3 bg-emerald-100 text-emerald-700 rounded-full mb-2">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <h4 className="text-lg font-bold text-slate-900">
                      Proceso de Importación Finalizado
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Resumen de la carga realizada en Supabase
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-center">
                      <p className="text-xs text-slate-500">Total Procesados</p>
                      <p className="text-xl font-black text-slate-800">
                        {importReport.total}
                      </p>
                    </div>
                    <div className="bg-emerald-50 p-3.5 rounded-xl border border-emerald-200 text-center">
                      <p className="text-xs text-emerald-700">Guardados con Éxito</p>
                      <p className="text-xl font-black text-emerald-700">
                        {importReport.successCount}
                      </p>
                    </div>
                    <div className="bg-rose-50 p-3.5 rounded-xl border border-rose-200 text-center col-span-2 sm:col-span-1">
                      <p className="text-xs text-rose-700">Fallidos / Errores</p>
                      <p className="text-xl font-black text-rose-700">
                        {importReport.failedCount}
                      </p>
                    </div>
                  </div>

                  {importReport.createdCategories.length > 0 && (
                    <div className="p-3 bg-purple-50 border border-purple-200 rounded-xl text-xs text-purple-900">
                      <strong>Categorías nuevas creadas en la base de datos: </strong>
                      <span>{importReport.createdCategories.join(', ')}</span>
                    </div>
                  )}

                  {importReport.errors.length > 0 && (
                    <div className="border border-rose-200 rounded-xl p-3 bg-rose-50/50 space-y-2 max-h-40 overflow-y-auto text-xs">
                      <p className="font-bold text-rose-800">Detalle de errores:</p>
                      {importReport.errors.map((err, idx) => (
                        <p key={idx} className="text-rose-700">
                          &bull; Fila {err.row} ({err.nombre}): {err.error}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between">
          <div>
            {currentStep > 1 && currentStep < 4 && !isImporting && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCurrentStep((prev) => prev - 1)}
                icon={<ArrowLeft className="w-4 h-4" />}
              >
                Atrás
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            {currentStep < 4 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClose}
                disabled={isImporting}
              >
                Cancelar
              </Button>
            )}

            {currentStep === 1 && (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={handleProceedToStep2}
                disabled={!selectedUserId || !workbookInfo || fileLoading}
                icon={<ArrowRight className="w-4 h-4" />}
                iconPosition="right"
              >
                Continuar a Mapeo
              </Button>
            )}

            {currentStep === 2 && (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={handleProceedToStep3}
                disabled={!mapping.nombreCol}
                icon={<ArrowRight className="w-4 h-4" />}
                iconPosition="right"
              >
                Revisar Filas
              </Button>
            )}

            {currentStep === 3 && (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={handleStartImport}
                disabled={validSelectedCount === 0 || isImporting}
                icon={<Upload className="w-4 h-4" />}
              >
                Iniciar Carga ({validSelectedCount} productos)
              </Button>
            )}

            {currentStep === 4 && !isImporting && (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={handleClose}
                icon={<Package className="w-4 h-4" />}
              >
                Finalizar y Ver Productos
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
