import React from 'react';

export interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  variant?: 'purple' | 'green' | 'neutral';
  badge?: {
    text: string;
    variant: 'success' | 'danger' | 'purple' | 'neutral';
  };
  onClick?: () => void;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  variant = 'purple',
  badge,
  onClick,
  className = '',
}) => {
  const iconBackgrounds = {
    purple: 'bg-purple-50 text-[#671F8D] border border-purple-100',
    green: 'bg-emerald-50 text-[#4CA247] border border-emerald-100',
    neutral: 'bg-slate-100 text-slate-700 border border-slate-200',
  };

  const badgeVariants = {
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    danger: 'bg-rose-50 text-rose-700 border-rose-200',
    purple: 'bg-purple-50 text-[#671F8D] border-purple-200',
    neutral: 'bg-slate-50 text-slate-600 border-slate-200',
  };

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between transition-all duration-150 ${
        onClick ? 'cursor-pointer hover:border-[#671F8D]/40 hover:shadow-md' : ''
      } ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {title}
          </span>
          <span className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1.5 tracking-tight">
            {value}
          </span>
        </div>
        <div className={`p-3 rounded-xl flex items-center justify-center shrink-0 ${iconBackgrounds[variant]}`}>
          {icon}
        </div>
      </div>

      {(subtitle || badge) && (
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>{subtitle}</span>
          {badge && (
            <span
              className={`px-2 py-0.5 rounded-md font-medium border text-[11px] ${
                badgeVariants[badge.variant]
              }`}
            >
              {badge.text}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
