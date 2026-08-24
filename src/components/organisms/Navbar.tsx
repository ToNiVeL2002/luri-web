import React from 'react';
import { isSupabaseConfigured } from '../../lib/supabase';
import { Badge } from '../atoms/Badge';
import { Database, Menu } from 'lucide-react';
import iconImg from '../../assets/icon.webp';

export interface NavbarProps {
  onToggleSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 py-3">
      <div className="flex items-center justify-between gap-4 max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          {onToggleSidebar && (
            <button
              onClick={onToggleSidebar}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              aria-label="Abrir menú"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <div className="flex items-center gap-2.5">
            <img
              src={iconImg}
              alt="LURi Logo"
              className="w-8 h-8 rounded-lg object-contain shadow-xs"
            />
            <div className="flex flex-col">
              <span className="font-extrabold text-base tracking-tight text-[#671F8D] leading-none">
                LURi <span className="font-medium text-xs text-slate-500">Admin</span>
              </span>
              <span className="text-[10px] text-slate-400 font-medium">Panel de Gestión</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Badge
            variant={isSupabaseConfigured ? 'success' : 'warning'}
            size="sm"
            dot
            className="hidden sm:inline-flex"
          >
            <Database className="w-3 h-3 mr-0.5" />
            {isSupabaseConfigured ? 'Supabase Conectado' : 'Sin conexión DB'}
          </Badge>

          <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
            <div className="w-8 h-8 rounded-full bg-purple-100 border border-purple-200 flex items-center justify-center text-[#671F8D] font-bold text-xs">
              AD
            </div>
            <div className="hidden md:flex flex-col">
              <span className="text-xs font-semibold text-slate-800 leading-tight">Administrador</span>
              <span className="text-[10px] text-slate-400">admin@luri.org</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
