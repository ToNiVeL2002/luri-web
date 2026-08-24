import React from 'react';
import { Loader2 } from 'lucide-react';

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  loading?: boolean;
  size?: 'sm' | 'md';
  activeColor?: 'purple' | 'green';
  id?: string;
  ariaLabel?: string;
}

export const Switch: React.FC<SwitchProps> = ({
  checked,
  onChange,
  disabled = false,
  loading = false,
  size = 'md',
  activeColor = 'green',
  id,
  ariaLabel,
}) => {
  const isInteractive = !disabled && !loading;

  const sizeClasses = {
    sm: {
      track: 'w-8 h-4.5',
      thumb: 'w-3.5 h-3.5',
      translate: 'translate-x-3.5',
    },
    md: {
      track: 'w-11 h-6',
      thumb: 'w-5 h-5',
      translate: 'translate-x-5',
    },
  };

  const activeBackground = {
    green: 'bg-[#4CA247]',
    purple: 'bg-[#671F8D]',
  };

  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={!isInteractive}
      onClick={() => isInteractive && onChange(!checked)}
      className={`relative inline-flex shrink-0 cursor-pointer rounded-full p-0.5 transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? activeBackground[activeColor] : 'bg-slate-200'
      } ${sizeClasses[size].track} ${
        activeColor === 'green' ? 'focus:ring-[#4CA247]/40' : 'focus:ring-[#671F8D]/40'
      }`}
    >
      <span
        className={`pointer-events-none inline-flex items-center justify-center transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
          sizeClasses[size].thumb
        } ${checked ? sizeClasses[size].translate : 'translate-x-0'}`}
      >
        {loading && (
          <Loader2
            className={`animate-spin text-slate-500 ${
              size === 'sm' ? 'w-2.5 h-2.5' : 'w-3.5 h-3.5'
            }`}
          />
        )}
      </span>
    </button>
  );
};
