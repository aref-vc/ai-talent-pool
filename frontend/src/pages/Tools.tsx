import { useState } from 'react';
import { Card } from '../components/common/Card';
import { Spinner } from '../components/common/Spinner';
import { useApi } from '../hooks/useApi';
import { api } from '../services/api';

// Electric Dark palette for categories
const CATEGORY_COLORS: Record<string, string> = {
  ai_services: '#BEFF00',
  cloud_platforms: '#00BAFE',
  crm_sales: '#00DE71',
  devops_monitoring: '#FFC000',
  analytics_bi: '#F04E50',
  project_management: '#00BAFE',
  collaboration: '#BEFF00',
  data_platforms: '#00DE71',
  security_identity: '#FFC000',
  erp_finance: '#F04E50',
  ci_cd: '#B3B3A3',
  design: '#00BAFE',
  marketing: '#BEFF00',
  support_service: '#00DE71',
  cloud_hosting: '#FFC000',
};

export function Tools() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const { data: toolsByCategory, loading } = useApi(() => api.getToolsByCategory(), []);
  const { data: toolMatrix } = useApi(
    () => api.getToolCompanyMatrix(selectedCategory || undefined),
    [selectedCategory]
  );

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <Spinner size={40} />
      </div>
    );
  }

  return (
    <div>
      {/* Category Overview */}
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem' }}>
          Tool Categories
        </h2>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => setSelectedCategory(null)}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: 'var(--border-radius-sm)',
              border: 'none',
              background: selectedCategory === null ? 'var(--lime)' : 'var(--bg-accent)',
              color: selectedCategory === null ? '#10100E' : 'var(--text-secondary)',
              fontSize: '0.8125rem',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            All
          </button>
          {toolsByCategory?.map(cat => (
            <button
              key={cat.category}
              onClick={() => setSelectedCategory(cat.category)}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: 'var(--border-radius-sm)',
                border: 'none',
                background: selectedCategory === cat.category ? 'var(--lime)' : 'var(--bg-accent)',
                color: selectedCategory === cat.category ? '#10100E' : 'var(--text-secondary)',
                fontSize: '0.8125rem',
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              {cat.display_name}
              <span className="mono" style={{ marginLeft: '0.5rem', opacity: 0.7 }}>
                {cat.total}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {/* Tools by Category */}
        <Card>
          <h3 style={{ marginBottom: '1rem', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {selectedCategory ? toolsByCategory?.find(c => c.category === selectedCategory)?.display_name : 'All Tools by Category'}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxHeight: '500px', overflowY: 'auto' }}>
            {toolsByCategory
              ?.filter(cat => !selectedCategory || cat.category === selectedCategory)
              .map(cat => (
                <div key={cat.category}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <div style={{ width: 10, height: 10, borderRadius: 2, background: CATEGORY_COLORS[cat.category] || '#B3B3A3' }} />
                    <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {cat.display_name}
                    </span>
                    <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginLeft: 'auto' }}>
                      {cat.total} mentions
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', paddingLeft: '1.25rem' }}>
                    {cat.tools.slice(0, 8).map(tool => (
                      <span
                        key={tool.name}
                        style={{
                          padding: '0.25rem 0.5rem',
                          borderRadius: 'var(--border-radius-sm)',
                          background: 'var(--bg-accent)',
                          fontSize: '0.75rem',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {tool.name}
                        <span className="mono" style={{ marginLeft: '0.35rem', color: 'var(--text-tertiary)' }}>
                          {tool.count}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        </Card>

        {/* Tool-Company Matrix */}
        <Card>
          <h3 style={{ marginBottom: '1rem', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Company Comparison
          </h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
              <thead>
                <tr>
                  <th style={thStyle}>Tool</th>
                  <th style={{ ...thStyle, textAlign: 'right' }}>Total</th>
                  <th style={thStyle}>Top Companies</th>
                </tr>
              </thead>
              <tbody>
                {toolMatrix?.slice(0, 15).map(item => {
                  const sortedCompanies = Object.entries(item.companies)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 3);
                  return (
                    <tr key={item.tool}>
                      <td style={tdStyle}>{item.tool}</td>
                      <td style={{ ...tdStyle, textAlign: 'right' }} className="mono">{item.total}</td>
                      <td style={tdStyle}>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                          {sortedCompanies.map(([company, count]) => (
                            <span
                              key={company}
                              style={{
                                padding: '0.125rem 0.375rem',
                                borderRadius: 'var(--border-radius-sm)',
                                background: 'rgba(0, 186, 254, 0.15)',
                                color: 'var(--cyan)',
                                fontSize: '0.7rem',
                              }}
                            >
                              {company} <span className="mono">{count}</span>
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Detailed Matrix Table */}
      <Card style={{ marginTop: '1.5rem' }}>
        <h3 style={{ marginBottom: '1rem', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Full Tool Matrix
        </h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.75rem' }}>
            <thead>
              <tr>
                <th style={thStyle}>Tool</th>
                {['OpenAI', 'Anthropic', 'X-AI', 'DeepMind', 'ElevenLabs', 'Synthesia', 'Cursor', 'Lovable'].map(company => (
                  <th key={company} style={{ ...thStyle, textAlign: 'center', minWidth: '70px' }}>
                    {company.replace('Google ', '')}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {toolMatrix?.slice(0, 25).map(item => (
                <tr key={item.tool}>
                  <td style={tdStyle}>{item.tool}</td>
                  {['OpenAI', 'Anthropic', 'X-AI', 'Google DeepMind', 'ElevenLabs', 'Synthesia', 'Cursor', 'Lovable'].map(company => {
                    const count = item.companies[company] || 0;
                    return (
                      <td
                        key={company}
                        style={{
                          ...tdStyle,
                          textAlign: 'center',
                          background: count > 0 ? `rgba(190, 255, 0, ${Math.min(count / 50, 0.4)})` : 'transparent',
                        }}
                        className="mono"
                      >
                        {count > 0 ? count : '-'}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

const thStyle = {
  textAlign: 'left' as const,
  padding: '0.75rem 0.5rem',
  borderBottom: '1px solid var(--border)',
  color: 'var(--text-tertiary)',
  fontSize: '0.7rem',
  fontWeight: 500,
  textTransform: 'uppercase' as const,
  letterSpacing: '0.03em',
};

const tdStyle = {
  padding: '0.625rem 0.5rem',
  borderBottom: '1px solid var(--border)',
};
