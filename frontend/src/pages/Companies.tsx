import { Header } from '../components/layout/Header';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Spinner } from '../components/common/Spinner';
import { HeatmapChart } from '../components/charts/HeatmapChart';
import { useApi } from '../hooks/useApi';
import { api } from '../services/api';

export function Companies() {
  const { data: companies, loading } = useApi(() => api.getCompanies(), []);
  const { data: skillMatrix } = useApi(() => api.getSkillMatrix(), []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <Spinner size={40} />
      </div>
    );
  }

  return (
    <div>
      <Header title="Companies" subtitle="AI companies and their hiring patterns" />

      {/* Company Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        {companies?.map(company => (
          <Card key={company.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '0.5rem' }}>{company.name}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.75rem' }}>
                  Platform: {company.platform}
                </p>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {company.top_skills.slice(0, 4).map(skill => (
                    <Badge key={skill} variant="primary">{skill}</Badge>
                  ))}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span
                  className="mono"
                  style={{
                    fontSize: '1.75rem',
                    fontWeight: 700,
                    background: 'var(--accent-gradient)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  {company.job_count}
                </span>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>open roles</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Skill Heatmap */}
      <Card>
        <h3 style={{ marginBottom: '1rem', fontSize: '1rem', fontWeight: 600 }}>Company-Skill Matrix</h3>
        {skillMatrix && skillMatrix.length > 0 && (
          <HeatmapChart data={skillMatrix} width={800} height={400} />
        )}
      </Card>
    </div>
  );
}
