import type { CSSProperties } from 'react';

interface BadgeProps {
  children: string;
  variant?: 'default' | 'primary' | 'success' | 'warning';
  style?: CSSProperties;
}

const variantStyles: Record<string, CSSProperties> = {
  default: { background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' },
  primary: { background: 'rgba(0, 212, 255, 0.15)', color: 'var(--accent-primary)' },
  success: { background: 'rgba(16, 185, 129, 0.15)', color: 'var(--success)' },
  warning: { background: 'rgba(245, 158, 11, 0.15)', color: 'var(--warning)' },
};

export function Badge({ children, variant = 'default', style }: BadgeProps) {
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '0.25rem 0.75rem',
        borderRadius: 'var(--border-radius-sm)',
        fontSize: '0.75rem',
        fontWeight: 500,
        ...variantStyles[variant],
        ...style,
      }}
    >
      {children}
    </span>
  );
}
