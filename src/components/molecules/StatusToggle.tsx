import React from 'react';
import { Switch } from '../atoms/Switch';
import { Badge } from '../atoms/Badge';

export interface StatusToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  loading?: boolean;
  disabled?: boolean;
  activeLabel?: string;
  inactiveLabel?: string;
  size?: 'sm' | 'md';
  activeColor?: 'purple' | 'green';
}

export const StatusToggle: React.FC<StatusToggleProps> = ({
  checked,
  onChange,
  loading = false,
  disabled = false,
  activeLabel = 'Habilitado',
  inactiveLabel = 'Deshabilitado',
  size = 'sm',
  activeColor = 'green',
}) => {
  return (
    <div className="inline-flex items-center gap-2">
      <Switch
        checked={checked}
        onChange={onChange}
        loading={loading}
        disabled={disabled}
        size={size}
        activeColor={activeColor}
      />
      <Badge
        variant={checked ? (activeColor === 'purple' ? 'purple' : 'success') : 'danger'}
        size="sm"
        dot
      >
        {checked ? activeLabel : inactiveLabel}
      </Badge>
    </div>
  );
};
