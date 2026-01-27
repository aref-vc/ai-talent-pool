import { Card } from './Card';

interface StatCardProps {
  value: string | number;
  label: string;
  trend?: number;
}

export function StatCard({ value, label, trend }: StatCardProps) {
  return (
    <Card>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        <span
          className="mono"
          style={{
            fontSize: '2rem',
            fontWeight: 600,
            color: 'var(--lime)',
            letterSpacing: '-0.02em',
          }}
        >
          {value}
        </span>
        <span style={{ color: 'var(--text-tertiary)', fontSize: '0.8125rem', fontWeight: 500 }}>
          {label}
        </span>
        {trend !== undefined && (
          <span
            className="mono"
            style={{
              fontSize: '0.75rem',
              color: trend >= 0 ? 'var(--emerald)' : 'var(--coral)',
            }}
          >
            {trend >= 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
    </Card>
  );
}
