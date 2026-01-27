import { NavLink } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { api } from '../../services/api';

const navItems = [
  { path: '/', label: 'Overview', icon: 'dashboard' },
  { path: '/companies', label: 'Companies', icon: 'apartment' },
  { path: '/skills', label: 'Skills', icon: 'code' },
  { path: '/tools', label: 'Tools', icon: 'handyman' },
  { path: '/jobs', label: 'Jobs', icon: 'work' },
];

export function TabNav() {
  const [companyCount, setCompanyCount] = useState<number | null>(null);

  useEffect(() => {
    api.getOverview().then(data => setCompanyCount(data.total_companies));
  }, []);
  return (
    <header
      style={{
        background: 'var(--bg-elevated)',
        borderBottom: '1px solid var(--border)',
        padding: '0 2rem',
        display: 'flex',
        alignItems: 'center',
        gap: '2rem',
        height: '56px',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      <div
        style={{
          fontSize: '1rem',
          fontWeight: 700,
          color: 'var(--lime)',
          whiteSpace: 'nowrap',
          letterSpacing: '-0.01em',
        }}
      >
        AI Talent Pool
      </div>

      <nav style={{ display: 'flex', gap: '0.25rem', flex: 1 }}>
        {navItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.5rem 1rem',
              borderRadius: 'var(--border-radius-sm)',
              color: isActive ? 'var(--cyan)' : 'var(--text-tertiary)',
              background: isActive ? 'rgba(var(--cyan-rgb), 0.1)' : 'transparent',
              textDecoration: 'none',
              fontSize: '0.875rem',
              fontWeight: 500,
              transition: 'all 0.15s ease',
            })}
          >
            <span className="material-symbols-rounded">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <span className="mono" style={{ color: 'var(--text-tertiary)', fontSize: '0.75rem' }}>
          {companyCount !== null ? `${companyCount} Companies` : '...'}
        </span>
        <div
          style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            background: 'var(--emerald)',
          }}
        />
      </div>
    </header>
  );
}
