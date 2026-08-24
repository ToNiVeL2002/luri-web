import React from 'react';

export interface FormFieldProps {
  label: string;
  id?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  id,
  required = false,
  error,
  hint,
  children,
  className = '',
}) => {
  return (
    <div className={`flex flex-col gap-1.5 w-full ${className}`}>
      <label
        htmlFor={id}
        className="text-xs font-semibold text-slate-700 flex items-center gap-1"
      >
        <span>{label}</span>
        {required && <span className="text-rose-500 font-bold">*</span>}
      </label>
      {children}
      {error && <span className="text-xs text-rose-500 font-medium">{error}</span>}
      {!error && hint && <span className="text-xs text-slate-500">{hint}</span>}
    </div>
  );
};
