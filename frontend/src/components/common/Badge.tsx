import type { CSSProperties } from 'react';

interface BadgeProps {
  children: string;
  variant?: 'default' | 'primary' | 'success' | 'warning';
  style?: CSSProperties;
}

// Electric Dark palette variants
const variantStyles: Record<string, CSSProperties> = {
  default: { background: 'var(--bg-accent)', color: 'var(--text-secondary)' },
  primary: { background: 'rgba(0, 186, 254, 0.15)', color: 'var(--cyan)' },
  success: { background: 'rgba(0, 222, 113, 0.15)', color: 'var(--emerald)' },
  warning: { background: 'rgba(255, 192, 0, 0.15)', color: 'var(--amber)' },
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
