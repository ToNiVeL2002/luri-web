export interface Usuario {
  id_usuario: number;
  nombre: string;
  apellido: string;
  celular: string;
  is_habilitado: boolean;
  fecre: string;
  is_femenino?: boolean | null;
}

export interface NewUsuario {
  nombre: string;
  apellido: string;
  celular: string;
  is_habilitado?: boolean;
  is_femenino?: boolean | null;
}

export interface Feria {
  id_feria: number;
  nombre: string;
  descripcion: string | null;
  fecre: string;
}

export interface NewFeria {
  nombre: string;
  descripcion?: string | null;
}

export interface AsignacionRow {
  id_agregar: number;
  is_activo: boolean;
  fecre: string;
  id_usuario: number;
  nombre_usuario: string;
  apellido_usuario: string;
  celular: string;
  id_feria: number;
  nombre_feria: string;
}

export interface Asignacion {
  id_agregar: number;
  is_activo: boolean;
  id_usuario: number;
  id_feria: number;
  fecre: string;
  nombre_usuario?: string;
  apellido_usuario?: string;
  celular?: string;
  nombre_feria?: string;
  cat_usuarios?: Usuario;
  cat_feria?: Feria;
}

export interface NewAsignacion {
  id_usuario: number;
  id_feria: number;
  is_activo?: boolean;
}
