import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, Store, UserPlus, Package, X } from 'lucide-react';
import iconImg from '../../assets/icon.webp';
import logoMujerImg from '../../assets/logo-mujer.webp';

export interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen = false, onClose }) => {
  const navItems = [
    {
      name: 'Panel Principal',
      path: '/',
      icon: <LayoutDashboard className="w-5 h-5" />,
    },
    {
      name: 'Usuarios',
      path: '/usuarios',
      icon: <Users className="w-5 h-5" />,
      description: 'Gestión de cat_usuarios',
    },
    {
      name: 'Productos',
      path: '/productos',
      icon: <Package className="w-5 h-5" />,
      description: 'Gestión y carga Excel',
    },
    {
      name: 'Ferias',
      path: '/ferias',
      icon: <Store className="w-5 h-5" />,
      description: 'Gestión de cat_feria',
    },
    {
      name: 'Asignaciones',
      path: '/asignaciones',
      icon: <UserPlus className="w-5 h-5" />,
      description: 'Vínculo ope_agregar',
    },
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-white border-r border-slate-200/80 flex flex-col transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={iconImg} alt="LURi" className="w-9 h-9 rounded-xl shadow-xs" />
            <div className="flex flex-col">
              <span className="font-black text-lg tracking-tight text-[#671F8D] leading-tight">
                LURi
              </span>
              <span className="text-[11px] font-semibold text-emerald-600 uppercase tracking-wider">
                Admin Center
              </span>
            </div>
          </div>

          {onClose && (
            <button
              onClick={onClose}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Navegación
          </div>
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              end={item.path === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 group ${
                  isActive
                    ? 'bg-[#671F8D] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-purple-50/80 hover:text-[#671F8D]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`transition-colors ${
                      isActive
                        ? 'text-white'
                        : 'text-slate-400 group-hover:text-[#671F8D]'
                    }`}
                  >
                    {item.icon}
                  </span>
                  <div className="flex flex-col">
                    <span>{item.name}</span>
                  </div>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer info */}
        <div className="p-4 border-t border-slate-100 bg-[#FDFCF7]/60">
          <div className="flex items-center gap-3">
            <img
              src={logoMujerImg}
              alt="LURi Mujer"
              className="w-8 h-8 rounded-lg object-contain opacity-85"
            />
            <div className="flex flex-col">
              <span className="text-xs font-bold text-slate-800">Ecosistema LURi</span>
              <span className="text-[10px] text-slate-400">v1.0.0 Web Admin</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
