import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { Producto, Categoria, ParsedExcelRow } from '../types/database.types';
import { useNotification } from '../context/NotificationContext';

export interface ImportProgress {
  current: number;
  total: number;
  phase: 'categories' | 'products' | 'done' | 'error';
  statusText: string;
}

export interface ImportResultReport {
  total: number;
  successCount: number;
  failedCount: number;
  createdCategories: string[];
  errors: { row: number; nombre: string; error: string }[];
}

export const useProductos = (selectedUserId?: number | null) => {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const { success, error: notifyError } = useNotification();

  // Cargar categorías disponibles mediante RPC fn_obtener_categorias
  const fetchCategorias = useCallback(async (): Promise<Categoria[]> => {
    try {
      const { data, error: catError } = await supabase.rpc('fn_obtener_categorias');

      if (catError) {
        console.warn('Fallo RPC fn_obtener_categorias, intentando fallback de tabla:', catError);
        const { data: tableData, error: tableError } = await supabase
          .from('cat_categorias')
          .select('*')
          .order('nombre', { ascending: true });

        if (tableError) throw catError;
        const res: Categoria[] = (tableData as Categoria[]) || [];
        setCategorias(res);
        return res;
      }

      const res: Categoria[] = (data as Categoria[]) || [];
      setCategorias(res);
      return res;
    } catch (err: any) {
      console.error('Error cargando categorías:', err);
      return [];
    }
  }, []);

  // Cargar productos usando la función RPC fn_admin_obtener_catalogo_completo
  const fetchProductos = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: rpcError } = await supabase.rpc('fn_admin_obtener_catalogo_completo');

      if (rpcError) {
        console.warn('Fallo RPC fn_admin_obtener_catalogo_completo, intentando consulta directa:', rpcError);
        const { data: tableData, error: tableError } = await supabase
          .from('cat_productos')
          .select(`
            id_producto,
            nombre,
            path_imagen,
            id_categoria,
            id_usuario,
            is_habilitado,
            fecre,
            femod,
            cat_categorias (nombre),
            cat_usuarios (nombre, apellido)
          `)
          .order('id_producto', { ascending: false });

        if (tableError) throw rpcError;
        let prods = (tableData as any[]) || [];
        if (selectedUserId) {
          prods = prods.filter((p) => Number(p.id_usuario) === Number(selectedUserId));
        }
        setProductos(prods);
        return;
      }

      let prods = (data as any[]) || [];
      if (selectedUserId) {
        prods = prods.filter((p) => Number(p.id_usuario) === Number(selectedUserId));
      }
      setProductos(prods);
    } catch (err: any) {
      const msg = err?.message || 'Error al cargar los productos';
      setError(msg);
      console.error('Error fetching productos:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedUserId]);

  useEffect(() => {
    fetchCategorias();
    fetchProductos();
  }, [fetchCategorias, fetchProductos]);

  /**
   * Asegura que exista una categoría y retorna su ID
   */
  const ensureCategoria = async (
    categoriaNombre: string,
    existingCategoriesMap: Map<string, number>
  ): Promise<number> => {
    const trimmed = categoriaNombre.trim();
    const normalized = trimmed.toLowerCase();

    if (existingCategoriesMap.has(normalized)) {
      return existingCategoriesMap.get(normalized)!;
    }

    // Crear categoría vía RPC fn_guardar_categoria
    const { data: newId, error: rpcError } = await supabase.rpc('fn_guardar_categoria', {
      p_id_categoria: null,
      p_nombre: trimmed,
    });

    if (rpcError) {
      // Si falla RPC, intentar inserción directa de respaldo
      const { data: insertData, error: insError } = await supabase
        .from('cat_categorias')
        .insert({ nombre: trimmed })
        .select('id_categoria')
        .single();

      if (insError) {
        throw new Error(`Error al crear categoría "${trimmed}": ${rpcError.message || insError.message}`);
      }

      const createdId = insertData.id_categoria;
      existingCategoriesMap.set(normalized, createdId);
      return createdId;
    }

    const createdId = Number(newId);
    existingCategoriesMap.set(normalized, createdId);
    return createdId;
  };

  /**
   * Importación masiva de productos desde filas parseadas de Excel
   */
  const importarProductos = async (
    idUsuario: number,
    rows: ParsedExcelRow[],
    onProgress?: (prog: ImportProgress) => void
  ): Promise<ImportResultReport> => {
    const selectedRows = rows.filter((r) => r.selected && r.isValid);
    const report: ImportResultReport = {
      total: selectedRows.length,
      successCount: 0,
      failedCount: 0,
      createdCategories: [],
      errors: [],
    };

    if (selectedRows.length === 0) {
      notifyError('Sin datos', 'No hay filas válidas seleccionadas para importar.');
      return report;
    }

    try {
      // 1. Obtener categorías actuales para armar mapa
      const currentCats: Categoria[] = await fetchCategorias();
      const categoriesMap = new Map<string, number>();
      currentCats.forEach((c: Categoria) => {
        categoriesMap.set(c.nombre.trim().toLowerCase(), c.id_categoria);
      });

      // 2. Extraer categorías únicas requeridas
      const uniqueCats = Array.from(new Set(selectedRows.map((r) => r.categoria.trim())));

      onProgress?.({
        current: 0,
        total: selectedRows.length,
        phase: 'categories',
        statusText: `Verificando ${uniqueCats.length} categorías...`,
      });

      // 3. Crear categorías faltantes
      for (const catName of uniqueCats) {
        const norm = catName.toLowerCase();
        if (!categoriesMap.has(norm)) {
          const newId = await ensureCategoria(catName, categoriesMap);
          report.createdCategories.push(catName);
          categoriesMap.set(norm, newId);
        }
      }

      // 4. Inserción de productos
      const totalProds = selectedRows.length;
      for (let i = 0; i < totalProds; i++) {
        const row = selectedRows[i];
        const catId = categoriesMap.get(row.categoria.trim().toLowerCase());

        onProgress?.({
          current: i + 1,
          total: totalProds,
          phase: 'products',
          statusText: `Guardando producto ${i + 1} de ${totalProds}: ${row.nombre}`,
        });

        try {
          if (!catId) {
            throw new Error(`No se pudo resolver el ID de la categoría "${row.categoria}"`);
          }

          // Inserción vía RPC fn_guardar_producto
          const { error: rpcError } = await supabase.rpc('fn_guardar_producto', {
            p_id_producto: null,
            p_nombre: row.nombre.trim(),
            p_path_imagen: null,
            p_id_categoria: catId,
            p_id_usuario: idUsuario,
            p_is_habilitado: row.is_habilitado ?? true,
          });

          if (rpcError) {
            // Intento de inserción directa como fallback
            const { error: insError } = await supabase.from('cat_productos').insert({
              nombre: row.nombre.trim(),
              path_imagen: null,
              id_categoria: catId,
              id_usuario: idUsuario,
              is_habilitado: row.is_habilitado ?? true,
            });

            if (insError) {
              throw new Error(rpcError.message || insError.message);
            }
          }

          report.successCount++;
        } catch (err: any) {
          report.failedCount++;
          report.errors.push({
            row: row.index,
            nombre: row.nombre,
            error: err?.message || 'Error desconocido al guardar producto',
          });
        }
      }

      onProgress?.({
        current: totalProds,
        total: totalProds,
        phase: 'done',
        statusText: 'Importación finalizada.',
      });

      await fetchCategorias();
      await fetchProductos();

      if (report.failedCount === 0) {
        success(
          'Importación Exitosa',
          `Se importaron ${report.successCount} productos correctamente.`
        );
      } else {
        notifyError(
          'Importación con Observaciones',
          `${report.successCount} productos guardados, ${report.failedCount} con error.`
        );
      }

      return report;
    } catch (err: any) {
      console.error('Error general durante la importación:', err);
      notifyError('Error de importación', err?.message || 'Ocurrió un error al procesar la carga.');
      onProgress?.({
        current: 0,
        total: selectedRows.length,
        phase: 'error',
        statusText: 'Error en la importación.',
      });
      return report;
    }
  };

  /**
   * Cambiar estado habilitado de un producto
   */
  const toggleProductoHabilitado = async (
    id_producto: number,
    currentStatus: boolean
  ): Promise<boolean> => {
    try {
      const newStatus = !currentStatus;
      const { error: sbError } = await supabase
        .from('cat_productos')
        .update({ is_habilitado: newStatus, femod: new Date().toISOString() })
        .eq('id_producto', id_producto);

      if (sbError) throw sbError;

      setProductos((prev) =>
        prev.map((p) =>
          p.id_producto === id_producto ? { ...p, is_habilitado: newStatus } : p
        )
      );
      success('Estado actualizado', 'El estado del producto fue modificado.');
      return true;
    } catch (err: any) {
      notifyError('Error', err?.message || 'No se pudo alternar el estado del producto.');
      return false;
    }
  };

  return {
    productos,
    categorias,
    loading,
    error,
    fetchProductos,
    fetchCategorias,
    importarProductos,
    toggleProductoHabilitado,
  };
};
