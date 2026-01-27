import { Card } from './Card';

interface StatCardProps {
  value: string | number;
  label: string;
  trend?: number;
}

export function StatCard({ value, label, trend }: StatCardProps) {
  return (
    <Card>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <span
          className="mono"
          style={{
            fontSize: '2rem',
            fontWeight: 700,
            background: 'var(--accent-gradient)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          {value}
        </span>
        <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
          {label}
        </span>
        {trend !== undefined && (
          <span
            style={{
              fontSize: '0.75rem',
              color: trend >= 0 ? 'var(--success)' : 'var(--error)',
            }}
          >
            {trend >= 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
    </Card>
  );
}
