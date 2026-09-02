import React from 'react';
import { useUsuarios } from '../hooks/useUsuarios';
import { useFerias } from '../hooks/useFerias';
import { useAsignaciones } from '../hooks/useAsignaciones';
import { StatCard } from '../components/molecules/StatCard';
import { Button } from '../components/atoms/Button';
import { Badge } from '../components/atoms/Badge';
import {
  Users,
  Store,
  UserPlus,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  HeartHandshake,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import logoMujerImg from '../assets/logo-mujer.webp';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { usuarios, loading: loadingUsers } = useUsuarios();
  const { ferias, loading: loadingFerias } = useFerias();
  const { asignaciones, loading: loadingAsignaciones } = useAsignaciones('all');

  const enabledUsersCount = usuarios.filter((u) => u.is_habilitado).length;
  const womenCount = usuarios.filter((u) => u.is_femenino === true).length;
  const activeAssignmentsCount = asignaciones.filter((a) => a.is_activo).length;

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-200">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#671F8D] via-[#551975] to-[#44145e] rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex flex-col gap-2 z-10 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-white/90 text-xs font-semibold backdrop-blur-xs w-max">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Panel de Administración LURi</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white m-0">
            Bienvenido al Centro de Control
          </h1>
          <p className="text-white/80 text-sm leading-relaxed">
            Gestiona la comunidad de feriantes, eventos de feria y asignaciones del ecosistema LURi de manera ágil y centralizada.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 z-10">
          <Button
            variant="secondary"
            size="md"
            onClick={() => navigate('/productos')}
            icon={<Sparkles className="w-4 h-4" />}
          >
            Cargar Productos Excel
          </Button>
          <Button
            variant="outline"
            size="md"
            onClick={() => navigate('/usuarios')}
            className="bg-white/10 text-white border-white/20 hover:bg-white/20"
            icon={<Users className="w-4 h-4" />}
          >
            Ver Usuarios
          </Button>
          <Button
            variant="outline"
            size="md"
            onClick={() => navigate('/asignaciones')}
            className="bg-white/10 text-white border-white/20 hover:bg-white/20"
            icon={<UserPlus className="w-4 h-4" />}
          >
            Asignar a Feria
          </Button>
        </div>

        {/* Decorative background watermark */}
        <div className="absolute right-0 bottom-0 top-0 opacity-10 pointer-events-none flex items-center justify-end pr-6">
          <img src={logoMujerImg} alt="" className="h-48 object-contain" />
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard
          title="Usuarios Registrados"
          value={loadingUsers ? '...' : usuarios.length}
          subtitle={`${enabledUsersCount} habilitados para operar`}
          icon={<Users className="w-6 h-6" />}
          variant="purple"
          badge={{
            text: `${womenCount} Emprendedoras`,
            variant: 'purple',
          }}
          onClick={() => navigate('/usuarios')}
        />

        <StatCard
          title="Ferias Creadas"
          value={loadingFerias ? '...' : ferias.length}
          subtitle="Espacios y eventos feriales"
          icon={<Store className="w-6 h-6" />}
          variant="purple"
          onClick={() => navigate('/ferias')}
        />

        <StatCard
          title="Participaciones Activas"
          value={loadingAsignaciones ? '...' : activeAssignmentsCount}
          subtitle={`${asignaciones.length} vinculaciones totales`}
          icon={<HeartHandshake className="w-6 h-6" />}
          variant="green"
          badge={{
            text: 'En Ferias',
            variant: 'success',
          }}
          onClick={() => navigate('/asignaciones')}
        />

        <StatCard
          title="Seguridad & Acceso"
          value="Activo"
          subtitle="Auth sin contraseña por celular"
          icon={<ShieldCheck className="w-6 h-6" />}
          variant="green"
          badge={{
            text: 'Supabase DB',
            variant: 'success',
          }}
        />
      </div>

      {/* Quick overview columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Users Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-purple-50 text-[#671F8D]">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Últimos Usuarios Registrados
              </h3>
            </div>
            <button
              onClick={() => navigate('/usuarios')}
              className="text-xs font-semibold text-[#671F8D] hover:underline flex items-center gap-1 cursor-pointer"
            >
              Ver todos <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {usuarios.slice(0, 4).map((u) => (
              <div
                key={u.id_usuario}
                className="py-3 flex items-center justify-between text-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-purple-100 text-[#671F8D] font-bold text-xs flex items-center justify-center">
                    {u.nombre.charAt(0)}
                  </div>
                  <div className="flex flex-col">
                    <span className="font-semibold text-slate-800">
                      {u.nombre} {u.apellido}
                    </span>
                    <span className="text-xs text-slate-400">Cel: {u.celular}</span>
                  </div>
                </div>
                <Badge
                  variant={u.is_habilitado ? 'success' : 'danger'}
                  size="sm"
                  dot
                >
                  {u.is_habilitado ? 'Habilitado' : 'Inactivo'}
                </Badge>
              </div>
            ))}

            {usuarios.length === 0 && !loadingUsers && (
              <p className="py-6 text-center text-xs text-slate-400">
                No hay usuarios registrados aún.
              </p>
            )}
          </div>
        </div>

        {/* Ferias Overview Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-purple-50 text-[#671F8D]">
                <Store className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Ferias Activas</h3>
            </div>
            <button
              onClick={() => navigate('/ferias')}
              className="text-xs font-semibold text-[#671F8D] hover:underline flex items-center gap-1 cursor-pointer"
            >
              Ver todas <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {ferias.slice(0, 4).map((f) => (
              <div
                key={f.id_feria}
                className="py-3 flex items-center justify-between text-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#4CA247] font-bold text-xs flex items-center justify-center">
                    <Store className="w-4 h-4" />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-semibold text-slate-800 line-clamp-1">
                      {f.nombre}
                    </span>
                    <span className="text-xs text-slate-400">
                      {f.totalActivos ?? 0} feriantes activos
                    </span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate(`/asignaciones?feria=${f.id_feria}`)}
                  className="text-xs"
                >
                  Ver Feriantes
                </Button>
              </div>
            ))}

            {ferias.length === 0 && !loadingFerias && (
              <p className="py-6 text-center text-xs text-slate-400">
                No hay ferias registradas aún.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
