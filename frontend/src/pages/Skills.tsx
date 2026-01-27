import { useMemo } from 'react';
import { Header } from '../components/layout/Header';
import { Card } from '../components/common/Card';
import { Spinner } from '../components/common/Spinner';
import { TreemapChart } from '../components/charts/TreemapChart';
import { BarChart } from '../components/charts/BarChart';
import { useApi } from '../hooks/useApi';
import { api } from '../services/api';

export function Skills() {
  const { data: skills, loading } = useApi(() => api.getSkillsRanking(), []);

  const treemapData = useMemo(() => {
    if (!skills) return { name: 'skills', children: [] };

    const byCategory: Record<string, { name: string; value: number }[]> = {};
    skills.forEach(skill => {
      if (!byCategory[skill.category]) byCategory[skill.category] = [];
      byCategory[skill.category].push({ name: skill.name, value: skill.count });
    });

    return {
      name: 'skills',
      children: Object.entries(byCategory).map(([cat, items]) => ({
        name: cat,
        children: items.slice(0, 8),
      })),
    };
  }, [skills]);

  const topSkillsData = useMemo(() => {
    if (!skills) return [];
    return skills.slice(0, 15).map(s => ({ name: s.name, value: s.percentage }));
  }, [skills]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <Spinner size={40} />
      </div>
    );
  }

  return (
    <div>
      <Header title="Skills Analysis" subtitle="Most in-demand skills across AI companies" />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* Top Skills Bar Chart */}
        <Card>
          <h3 style={{ marginBottom: '1rem', fontSize: '1rem', fontWeight: 600 }}>Top 15 Skills</h3>
          <BarChart data={topSkillsData} width={420} height={420} />
        </Card>

        {/* Skill Categories Treemap */}
        <Card>
          <h3 style={{ marginBottom: '1rem', fontSize: '1rem', fontWeight: 600 }}>Skills by Category</h3>
          <TreemapChart data={treemapData} width={420} height={300} />
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '1rem' }}>
            {[
              { cat: 'languages', label: 'Languages', color: '#00d4ff' },
              { cat: 'ml_frameworks', label: 'ML Frameworks', color: '#7c3aed' },
              { cat: 'cloud_infra', label: 'Cloud/Infra', color: '#10b981' },
              { cat: 'ai_concepts', label: 'AI Concepts', color: '#6366f1' },
            ].map(item => (
              <div key={item.cat} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: item.color }} />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{item.label}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Skills Table */}
      <Card>
        <h3 style={{ marginBottom: '1rem', fontSize: '1rem', fontWeight: 600 }}>All Skills</h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={thStyle}>Rank</th>
                <th style={thStyle}>Skill</th>
                <th style={thStyle}>Category</th>
                <th style={thStyle}>Count</th>
                <th style={thStyle}>% of Jobs</th>
              </tr>
            </thead>
            <tbody>
              {skills?.slice(0, 25).map((skill, idx) => (
                <tr key={skill.id}>
                  <td style={tdStyle} className="mono">{idx + 1}</td>
                  <td style={tdStyle}>{skill.name}</td>
                  <td style={tdStyle}>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                      {skill.category.replace('_', ' ')}
                    </span>
                  </td>
                  <td style={tdStyle} className="mono">{skill.count}</td>
                  <td style={tdStyle} className="mono">{skill.percentage}%</td>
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
  padding: '0.75rem',
  borderBottom: '1px solid var(--border-color)',
  color: 'var(--text-secondary)',
  fontSize: '0.75rem',
  fontWeight: 500,
  textTransform: 'uppercase' as const,
};

const tdStyle = {
  padding: '0.75rem',
  borderBottom: '1px solid var(--border-color)',
  fontSize: '0.875rem',
};
