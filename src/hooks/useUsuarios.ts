import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { Usuario, NewUsuario } from '../types/database.types';
import { useNotification } from '../context/NotificationContext';

export const useUsuarios = () => {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const { success, error: notifyError } = useNotification();

  const fetchUsuarios = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: sbError } = await supabase.rpc('fn_admin_obtener_usuarios');

      if (sbError) {
        console.warn('Fallo RPC fn_admin_obtener_usuarios, intentando tabla directa:', sbError);
        const { data: tableData, error: tableError } = await supabase
          .from('cat_usuarios')
          .select('*')
          .order('id_usuario', { ascending: false });

        if (tableError) throw sbError;
        setUsuarios(tableData || []);
        return;
      }

      setUsuarios(data || []);
    } catch (err: any) {
      const msg = err?.message || 'Error al cargar los usuarios';
      setError(msg);
      console.error('Error fetching usuarios:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsuarios();
  }, [fetchUsuarios]);

  const createUsuario = async (newUserData: NewUsuario): Promise<boolean> => {
    try {
      setError(null);

      // Usar función RPC fn_admin_gestionar_usuario
      const { data: newId, error: sbError } = await supabase.rpc(
        'fn_admin_gestionar_usuario',
        {
          p_id_usuario: null,
          p_nombre: newUserData.nombre.trim(),
          p_apellido: newUserData.apellido.trim(),
          p_celular: newUserData.celular.trim(),
          p_is_habilitado: newUserData.is_habilitado ?? true,
        }
      );

      if (sbError) {
        if (sbError.code === '23505' || sbError.message.includes('unique')) {
          notifyError('Celular duplicado', 'Ya existe un usuario registrado con este número de celular.');
        } else {
          notifyError('Error al crear usuario', sbError.message);
        }
        return false;
      }

      success('Usuario creado', `${newUserData.nombre} ${newUserData.apellido} fue registrado exitosamente.`);
      await fetchUsuarios();
      return Boolean(newId);
    } catch (err: any) {
      notifyError('Error inesperado', err?.message || 'No se pudo crear el usuario.');
      return false;
    }
  };

  const updateUsuario = async (
    id_usuario: number,
    userData: Partial<NewUsuario>
  ): Promise<boolean> => {
    try {
      setActionLoadingId(id_usuario);
      const { error: sbError } = await supabase.rpc(
        'fn_admin_gestionar_usuario',
        {
          p_id_usuario: id_usuario,
          p_nombre: userData.nombre?.trim() ?? null,
          p_apellido: userData.apellido?.trim() ?? null,
          p_celular: userData.celular?.trim() ?? null,
          p_is_habilitado: userData.is_habilitado ?? null,
        }
      );

      if (sbError) {
        notifyError('Error al actualizar usuario', sbError.message);
        return false;
      }

      success('Usuario actualizado', 'Los datos del usuario han sido guardados.');
      await fetchUsuarios();
      return true;
    } catch (err: any) {
      notifyError('Error', err?.message || 'No se pudo actualizar el usuario.');
      return false;
    } finally {
      setActionLoadingId(null);
    }
  };

  const toggleUsuarioHabilitado = async (
    id_usuario: number,
    currentStatus: boolean
  ): Promise<boolean> => {
    try {
      setActionLoadingId(id_usuario);
      const newStatus = !currentStatus;

      const { error: sbError } = await supabase.rpc(
        'fn_admin_gestionar_usuario',
        {
          p_id_usuario: id_usuario,
          p_is_habilitado: newStatus,
        }
      );

      if (sbError) {
        notifyError('Error al actualizar estado', sbError.message);
        return false;
      }

      setUsuarios((prev) =>
        prev.map((u) =>
          u.id_usuario === id_usuario ? { ...u, is_habilitado: newStatus } : u
        )
      );

      success(
        'Estado actualizado',
        `El usuario fue ${newStatus ? 'habilitado' : 'deshabilitado'} correctamente.`
      );
      return true;
    } catch (err: any) {
      notifyError('Error', err?.message || 'No se pudo alternar el estado del usuario.');
      return false;
    } finally {
      setActionLoadingId(null);
    }
  };

  return {
    usuarios,
    loading,
    error,
    actionLoadingId,
    fetchUsuarios,
    createUsuario,
    updateUsuario,
    toggleUsuarioHabilitado,
  };
};
