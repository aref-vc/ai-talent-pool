interface HeaderProps {
  title: string;
  subtitle?: string;
}

export function Header({ title, subtitle }: HeaderProps) {
  const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  return (
    <header
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '2rem',
      }}
    >
      <div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 600 }}>{title}</h1>
        {subtitle && (
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{subtitle}</p>
        )}
      </div>
      <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
        Last updated: {today}
      </span>
    </header>
  );
}
