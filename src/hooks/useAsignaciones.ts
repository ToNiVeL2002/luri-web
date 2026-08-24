import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { Asignacion, NewAsignacion, AsignacionRow } from '../types/database.types';
import { useNotification } from '../context/NotificationContext';

export const useAsignaciones = (selectedFeriaId?: number | 'all') => {
  const [asignaciones, setAsignaciones] = useState<Asignacion[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const { success, error: notifyError } = useNotification();

  const fetchAsignaciones = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Consumir función RPC fn_admin_obtener_asignaciones
      const { data: rpcData, error: sbError } = await supabase.rpc('fn_admin_obtener_asignaciones');

      if (sbError) {
        console.warn('Fallo RPC fn_admin_obtener_asignaciones, intentando consulta directa:', sbError);

        let query = supabase
          .from('ope_agregar')
          .select(`
            id_agregar,
            is_activo,
            id_usuario,
            id_feria,
            fecre,
            cat_usuarios (
              id_usuario,
              nombre,
              apellido,
              celular,
              is_habilitado,
              is_femenino,
              fecre
            ),
            cat_feria (
              id_feria,
              nombre,
              descripcion,
              fecre
            )
          `)
          .order('id_agregar', { ascending: false });

        if (selectedFeriaId && selectedFeriaId !== 'all') {
          query = query.eq('id_feria', selectedFeriaId);
        }

        const { data: tableData, error: tableError } = await query;
        if (tableError) throw sbError;

        const formattedTable: Asignacion[] = (tableData || []).map((item: any) => ({
          id_agregar: item.id_agregar,
          is_activo: item.is_activo,
          id_usuario: item.id_usuario,
          id_feria: item.id_feria,
          fecre: item.fecre,
          cat_usuarios: item.cat_usuarios,
          cat_feria: item.cat_feria,
        }));

        setAsignaciones(formattedTable);
        return;
      }

      // Filtrar por feria si corresponde
      const rawList: AsignacionRow[] = rpcData || [];
      const filtered =
        selectedFeriaId && selectedFeriaId !== 'all'
          ? rawList.filter((item) => Number(item.id_feria) === Number(selectedFeriaId))
          : rawList;

      // Formatear al modelo Asignacion
      const formatted: Asignacion[] = filtered.map((item) => ({
        id_agregar: item.id_agregar,
        is_activo: item.is_activo,
        id_usuario: item.id_usuario,
        id_feria: item.id_feria,
        fecre: item.fecre,
        nombre_usuario: item.nombre_usuario,
        apellido_usuario: item.apellido_usuario,
        celular: item.celular,
        nombre_feria: item.nombre_feria,
        cat_usuarios: {
          id_usuario: item.id_usuario,
          nombre: item.nombre_usuario,
          apellido: item.apellido_usuario,
          celular: item.celular,
          is_habilitado: true,
          fecre: item.fecre,
        },
        cat_feria: {
          id_feria: item.id_feria,
          nombre: item.nombre_feria,
          descripcion: null,
          fecre: item.fecre,
        },
      }));

      setAsignaciones(formatted);
    } catch (err: any) {
      const msg = err?.message || 'Error al cargar asignaciones';
      setError(msg);
      console.error('Error fetching asignaciones:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedFeriaId]);

  useEffect(() => {
    fetchAsignaciones();
  }, [fetchAsignaciones]);

  const assignUsuario = async (dataToAssign: NewAsignacion): Promise<boolean> => {
    try {
      setError(null);

      // Usar función RPC fn_admin_gestionar_asignacion
      const { data: newId, error: sbError } = await supabase.rpc(
        'fn_admin_gestionar_asignacion',
        {
          p_id_agregar: null,
          p_id_usuario: dataToAssign.id_usuario,
          p_id_feria: dataToAssign.id_feria,
          p_is_activo: dataToAssign.is_activo ?? true,
        }
      );

      if (sbError) {
        notifyError('Error al asignar usuario', sbError.message);
        return false;
      }

      success('Asignación exitosa', 'El feriante fue vinculado a la feria.');
      await fetchAsignaciones();
      return Boolean(newId);
    } catch (err: any) {
      notifyError('Error inesperado', err?.message || 'No se pudo realizar la asignación.');
      return false;
    }
  };

  const toggleAsignacionActiva = async (
    id_agregar: number,
    currentStatus: boolean
  ): Promise<boolean> => {
    try {
      setActionLoadingId(id_agregar);
      const newStatus = !currentStatus;

      // Usar función RPC fn_admin_gestionar_asignacion para actualizar estado
      const { error: sbError } = await supabase.rpc(
        'fn_admin_gestionar_asignacion',
        {
          p_id_agregar: id_agregar,
          p_is_activo: newStatus,
        }
      );

      if (sbError) {
        notifyError('Error al actualizar estado', sbError.message);
        return false;
      }

      setAsignaciones((prev) =>
        prev.map((a) =>
          a.id_agregar === id_agregar ? { ...a, is_activo: newStatus } : a
        )
      );

      success(
        'Participación actualizada',
        `El feriante fue marcado como ${newStatus ? 'Activo' : 'Inactivo'} en la feria.`
      );
      return true;
    } catch (err: any) {
      notifyError('Error', err?.message || 'No se pudo cambiar el estado de participación.');
      return false;
    } finally {
      setActionLoadingId(null);
    }
  };

  const deleteAsignacion = async (id_agregar: number): Promise<boolean> => {
    try {
      setActionLoadingId(id_agregar);

      // Eliminación de registro o desactivación
      const { error: sbError } = await supabase
        .from('ope_agregar')
        .delete()
        .eq('id_agregar', id_agregar);

      if (sbError) {
        notifyError('Error al desvincular', sbError.message);
        return false;
      }

      setAsignaciones((prev) => prev.filter((a) => a.id_agregar !== id_agregar));
      success('Desvinculado', 'El usuario fue retirado de la feria exitosamente.');
      return true;
    } catch (err: any) {
      notifyError('Error', err?.message || 'No se pudo retirar la asignación.');
      return false;
    } finally {
      setActionLoadingId(null);
    }
  };

  return {
    asignaciones,
    loading,
    error,
    actionLoadingId,
    fetchAsignaciones,
    assignUsuario,
    toggleAsignacionActiva,
    deleteAsignacion,
  };
};
