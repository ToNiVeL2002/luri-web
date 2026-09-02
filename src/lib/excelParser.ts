import * as XLSX from 'xlsx';
import type { ColumnMapping, ParsedExcelRow } from '../types/database.types';

export interface ExcelWorkbookInfo {
  sheetNames: string[];
  activeSheet: string;
  headers: string[];
  rawRows: Record<string, any>[];
}

/**
 * Lee un archivo Excel o CSV y extrae la información de las hojas y la primera hoja activa
 */
export const readExcelFile = async (file: File): Promise<ExcelWorkbookInfo> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });

        if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
          throw new Error('El archivo no contiene hojas de cálculo.');
        }

        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];

        // Obtener filas como array de objetos
        const rawRows = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet, {
          defval: '',
          raw: false,
        });

        // Obtener encabezados
        const headers = extractHeadersFromWorksheet(worksheet);

        resolve({
          sheetNames: workbook.SheetNames,
          activeSheet: firstSheetName,
          headers,
          rawRows,
        });
      } catch (err: any) {
        reject(new Error(err?.message || 'Error al procesar el archivo Excel.'));
      }
    };

    reader.onerror = () => {
      reject(new Error('No se pudo leer el archivo seleccionado.'));
    };

    reader.readAsArrayBuffer(file);
  });
};

/**
 * Lee una hoja específica de un archivo
 */
export const readSpecificSheet = (
  fileBuffer: ArrayBuffer,
  sheetName: string
): { headers: string[]; rawRows: Record<string, any>[] } => {
  const workbook = XLSX.read(fileBuffer, { type: 'array' });
  const worksheet = workbook.Sheets[sheetName];

  if (!worksheet) {
    throw new Error(`No se encontró la hoja "${sheetName}".`);
  }

  const rawRows = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet, {
    defval: '',
    raw: false,
  });
  const headers = extractHeadersFromWorksheet(worksheet);

  return { headers, rawRows };
};

/**
 * Extrae los nombres de columna de la primera fila
 */
export const extractHeadersFromWorksheet = (worksheet: XLSX.WorkSheet): string[] => {
  const headers: string[] = [];
  const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1:A1');

  for (let col = range.s.c; col <= range.e.c; col++) {
    const cellAddress = XLSX.utils.encode_cell({ r: range.s.r, c: col });
    const cell = worksheet[cellAddress];
    if (cell && cell.v !== undefined && cell.v !== null && String(cell.v).trim() !== '') {
      headers.push(String(cell.v).trim());
    }
  }

  return headers;
};

/**
 * Sugiere un mapeo automático de columnas analizando los nombres de encabezados
 */
export const suggestColumnMapping = (headers: string[]): ColumnMapping => {
  const mapping: ColumnMapping = {
    nombreCol: '',
    categoriaCol: '',
    habilitadoCol: '',
  };

  const normalize = (str: string) =>
    str
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();

  for (const h of headers) {
    const norm = normalize(h);

    // Detección de Nombre del Producto
    if (!mapping.nombreCol) {
      if (
        norm === 'nombre' ||
        norm === 'producto' ||
        norm === 'nombre producto' ||
        norm === 'nombre del producto' ||
        norm === 'articulo' ||
        norm === 'descripcion' ||
        norm === 'item' ||
        norm.includes('producto')
      ) {
        mapping.nombreCol = h;
      }
    }

    // Detección de Categoría
    if (!mapping.categoriaCol) {
      if (
        norm === 'categoria' ||
        norm === 'categoria producto' ||
        norm === 'rubro' ||
        norm === 'tipo' ||
        norm === 'clasificacion' ||
        norm.includes('categor')
      ) {
        mapping.categoriaCol = h;
      }
    }

    // Detección de Habilitado/Estado
    if (!mapping.habilitadoCol) {
      if (
        norm === 'habilitado' ||
        norm === 'activo' ||
        norm === 'estado' ||
        norm === 'status' ||
        norm === 'visible'
      ) {
        mapping.habilitadoCol = h;
      }
    }
  }

  return mapping;
};

/**
 * Transforma y valida las filas crudas según el mapeo de columnas indicado
 */
export const parseRowsWithMapping = (
  rawRows: Record<string, any>[],
  mapping: ColumnMapping,
  defaultCategoria: string = 'General'
): ParsedExcelRow[] => {
  return rawRows
    .map((row, idx) => {
      const rawNombre = mapping.nombreCol ? String(row[mapping.nombreCol] ?? '').trim() : '';
      const rawCat = mapping.categoriaCol ? String(row[mapping.categoriaCol] ?? '').trim() : '';
      const rawHab = mapping.habilitadoCol ? String(row[mapping.habilitadoCol] ?? '').trim().toLowerCase() : '';

      const errors: string[] = [];

      if (!rawNombre) {
        errors.push('Nombre de producto requerido');
      }

      const categoriaFinal = rawCat || defaultCategoria.trim() || 'General';

      // Interpretar boolean de habilitado
      let isHabilitado = true;
      if (rawHab) {
        if (['no', 'false', '0', 'inactivo', 'deshabilitado', 'off'].includes(rawHab)) {
          isHabilitado = false;
        }
      }

      const isValid = errors.length === 0;

      return {
        index: idx + 1,
        nombre: rawNombre,
        categoria: categoriaFinal,
        is_habilitado: isHabilitado,
        selected: isValid, // Por defecto seleccionado si es válido
        isValid,
        errors,
      };
    })
    .filter((row) => row.nombre !== '' || row.categoria !== defaultCategoria); // Omitir filas totalmente vacías
};
