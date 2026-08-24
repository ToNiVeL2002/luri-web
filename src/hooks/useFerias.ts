import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { Feria, NewFeria, AsignacionRow } from '../types/database.types';
import { useNotification } from '../context/NotificationContext';

export interface FeriaWithStats extends Feria {
  totalAsignados?: number;
  totalActivos?: number;
}

export const useFerias = () => {
  const [ferias, setFerias] = useState<FeriaWithStats[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const { success, error: notifyError } = useNotification();

  const fetchFerias = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Consumir función RPC fn_admin_obtener_ferias
      let feriasData: Feria[] | null = null;
      const { data: rpcFerias, error: feriasError } = await supabase.rpc('fn_admin_obtener_ferias');

      if (feriasError) {
        console.warn('Fallo RPC fn_admin_obtener_ferias, intentando tabla directa:', feriasError);
        const { data: tableData, error: tableError } = await supabase
          .from('cat_feria')
          .select('*')
          .order('id_feria', { ascending: false });

        if (tableError) throw feriasError;
        feriasData = tableData;
      } else {
        feriasData = rpcFerias;
      }

      // Obtener asignaciones para calcular métricas por feria
      let asignacionesData: Array<{ id_feria: number; is_activo: boolean }> = [];
      const { data: rpcAsignaciones } = await supabase.rpc('fn_admin_obtener_asignaciones');

      if (rpcAsignaciones) {
        asignacionesData = rpcAsignaciones.map((a: AsignacionRow) => ({
          id_feria: a.id_feria,
          is_activo: a.is_activo,
        }));
      } else {
        const { data: tableAsig } = await supabase
          .from('ope_agregar')
          .select('id_feria, is_activo');
        if (tableAsig) asignacionesData = tableAsig;
      }

      const feriasWithCount: FeriaWithStats[] = (feriasData || []).map((f) => {
        const related = asignacionesData.filter((a) => a.id_feria === f.id_feria);
        return {
          ...f,
          totalAsignados: related.length,
          totalActivos: related.filter((a) => a.is_activo).length,
        };
      });

      setFerias(feriasWithCount);
    } catch (err: any) {
      const msg = err?.message || 'Error al cargar las ferias';
      setError(msg);
      console.error('Error fetching ferias:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFerias();
  }, [fetchFerias]);

  const createFeria = async (newFeriaData: NewFeria): Promise<boolean> => {
    try {
      setError(null);

      // Usar función RPC fn_admin_gestionar_feria
      const { data: newId, error: sbError } = await supabase.rpc(
        'fn_admin_gestionar_feria',
        {
          p_id_feria: null,
          p_nombre: newFeriaData.nombre.trim(),
          p_descripcion: newFeriaData.descripcion ? newFeriaData.descripcion.trim() : null,
        }
      );

      if (sbError) {
        notifyError('Error al crear feria', sbError.message);
        return false;
      }

      success('Feria creada', `La feria "${newFeriaData.nombre}" fue registrada exitosamente.`);
      await fetchFerias();
      return Boolean(newId);
    } catch (err: any) {
      notifyError('Error inesperado', err?.message || 'No se pudo crear la feria.');
      return false;
    }
  };

  const updateFeria = async (
    id_feria: number,
    feriaData: Partial<NewFeria>
  ): Promise<boolean> => {
    try {
      setActionLoadingId(id_feria);
      const { error: sbError } = await supabase.rpc(
        'fn_admin_gestionar_feria',
        {
          p_id_feria: id_feria,
          p_nombre: feriaData.nombre ? feriaData.nombre.trim() : null,
          p_descripcion: feriaData.descripcion !== undefined ? feriaData.descripcion?.trim() : null,
        }
      );

      if (sbError) {
        notifyError('Error al actualizar feria', sbError.message);
        return false;
      }

      success('Feria actualizada', 'Los cambios en la feria han sido guardados.');
      await fetchFerias();
      return true;
    } catch (err: any) {
      notifyError('Error', err?.message || 'No se pudo actualizar la feria.');
      return false;
    } finally {
      setActionLoadingId(null);
    }
  };

  return {
    ferias,
    loading,
    error,
    actionLoadingId,
    fetchFerias,
    createFeria,
    updateFeria,
  };
};
