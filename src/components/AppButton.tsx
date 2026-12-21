import type { ReactNode } from 'react';

interface AppButtonProps {
  children: ReactNode;
  onClick: () => void;
  variant?: 'primary' | 'secondary' | 'neutral' | 'danger';
  className?: string;
  disabled?: boolean;
}

export function AppButton({ children, onClick, variant = 'primary', className = '', disabled = false }: AppButtonProps) {
  return (
    <button className={`app-button app-button--${variant} ${className}`} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}