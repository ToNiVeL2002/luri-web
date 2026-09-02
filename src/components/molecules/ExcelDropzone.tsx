import React, { useRef, useState } from 'react';
import { UploadCloud, FileSpreadsheet, X, Layers } from 'lucide-react';
import { Button } from '../atoms/Button';
import { Select } from '../atoms/Select';

export interface ExcelDropzoneProps {
  file: File | null;
  sheetNames: string[];
  activeSheet: string;
  onFileSelect: (file: File) => void;
  onSheetChange: (sheetName: string) => void;
  onFileRemove: () => void;
  disabled?: boolean;
}

export const ExcelDropzone: React.FC<ExcelDropzoneProps> = ({
  file,
  sheetNames,
  activeSheet,
  onFileSelect,
  onSheetChange,
  onFileRemove,
  disabled = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (disabled) return;
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      if (isValidFileType(droppedFile)) {
        onFileSelect(droppedFile);
      }
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selected = e.target.files[0];
      if (isValidFileType(selected)) {
        onFileSelect(selected);
      }
    }
  };

  const isValidFileType = (f: File) => {
    const validExtensions = ['.xlsx', '.xls', '.csv'];
    const fileName = f.name.toLowerCase();
    return validExtensions.some((ext) => fileName.endsWith(ext));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="block w-full space-y-3">
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx, .xls, .csv"
        className="hidden"
        onChange={handleFileInputChange}
        disabled={disabled}
      />

      {!file ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !disabled && fileInputRef.current?.click()}
          className={`block w-full p-8 border-2 border-dashed rounded-2xl text-center cursor-pointer transition-all duration-150 ${
            isDragging
              ? 'border-[#671F8D] bg-purple-50/60'
              : 'border-slate-300 hover:border-[#671F8D]/60 hover:bg-slate-50/80 bg-white'
          } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
        >
          <div className="flex flex-col items-center justify-center space-y-3">
            <div className="p-3 bg-purple-100/70 text-[#671F8D] rounded-2xl">
              <UploadCloud className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800">
                Arrastra tu archivo Excel aquí o haz clic para seleccionarlo
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Formatos compatibles: .xlsx, .xls, .csv (hasta 15 MB)
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled}
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
            >
              Explorar archivos
            </Button>
          </div>
        </div>
      ) : (
        <div className="block w-full bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="p-2.5 bg-emerald-100/80 text-emerald-700 rounded-xl shrink-0">
                <FileSpreadsheet className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-800 truncate">{file.name}</p>
                <p className="text-xs text-slate-500">{formatFileSize(file.size)}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onFileRemove}
              disabled={disabled}
              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
              title="Quitar archivo"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {sheetNames.length > 1 && (
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-3">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 shrink-0">
                <Layers className="w-4 h-4 text-purple-600" />
                Hoja a importar:
              </span>
              <div className="flex-1 max-w-xs">
                <Select
                  value={activeSheet}
                  onChange={(e) => onSheetChange(e.target.value)}
                  disabled={disabled}
                >
                  {sheetNames.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
