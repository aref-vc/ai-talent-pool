import { useMemo } from 'react';
import { Card } from '../components/common/Card';
import { StatCard } from '../components/common/StatCard';
import { Spinner } from '../components/common/Spinner';
import { BarChart } from '../components/charts/BarChart';
import { DonutChart } from '../components/charts/DonutChart';
import { RadarChart } from '../components/charts/RadarChart';
import { useApi } from '../hooks/useApi';
import { api } from '../services/api';

export function Dashboard() {
  const { data: overview, loading: overviewLoading } = useApi(() => api.getOverview(), []);
  const { data: skills, loading: skillsLoading } = useApi(() => api.getAnalyticsSkills(3, 15), []);
  const { data: tools, loading: toolsLoading } = useApi(() => api.getAnalyticsTools(3, 15), []);
  const { data: departments, loading: deptsLoading } = useApi(() => api.getByDepartment(), []);
  const { data: companyAnalytics } = useApi(() => api.getByCompany(), []);

  const topSkillsData = useMemo(() => {
    if (!skills) return [];
    return skills.slice(0, 10).map(s => ({ name: s.name, value: s.percentage }));
  }, [skills]);

  const topToolsData = useMemo(() => {
    if (!tools) return [];
    return tools.slice(0, 10).map(t => ({ name: t.name, value: t.percentage }));
  }, [tools]);

  const deptData = useMemo(() => {
    if (!departments) return [];
    return departments.slice(0, 6).map(d => ({ name: d.department, value: d.count }));
  }, [departments]);

  const radarData = useMemo(() => {
    if (!companyAnalytics) return { data: [], labels: [] };
    const top4 = companyAnalytics.slice(0, 4);
    const maxJobs = Math.max(...top4.map(c => c.total_jobs)) || 1;

    return {
      data: top4.map(c => [
        { axis: 'Research', value: (c.research_jobs / maxJobs) * 100 },
        { axis: 'Engineering', value: (c.engineering_jobs / maxJobs) * 100 },
        { axis: 'Remote', value: (c.remote_jobs / maxJobs) * 100 },
        { axis: 'Senior', value: (c.senior_jobs / maxJobs) * 100 },
        { axis: 'Total', value: (c.total_jobs / maxJobs) * 100 },
      ]),
      labels: top4.map(c => c.company),
    };
  }, [companyAnalytics]);

  const loading = overviewLoading || skillsLoading || toolsLoading || deptsLoading;

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <Spinner size={40} />
      </div>
    );
  }

  return (
    <div>
      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        <StatCard value={overview?.total_jobs || 0} label="Total Jobs" />
        <StatCard value={overview?.total_companies || 8} label="Companies" />
        <StatCard value={skills?.length || 0} label="Skills" />
        <StatCard value={tools?.length || 0} label="Tools" />
      </div>

      {/* Charts Row 1: Skills & Tools */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <Card>
          <h3 style={{ marginBottom: '1rem', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Top Skills
          </h3>
          <BarChart data={topSkillsData} width={440} height={320} />
        </Card>
        <Card>
          <h3 style={{ marginBottom: '1rem', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Top Tools
          </h3>
          <BarChart data={topToolsData} width={440} height={320} />
        </Card>
      </div>

      {/* Charts Row 2: Company & Department */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <Card>
          <h3 style={{ marginBottom: '1rem', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Company Comparison
          </h3>
          {radarData.data.length > 0 && (
            <RadarChart data={radarData.data} labels={radarData.labels} width={340} height={300} />
          )}
        </Card>
        <Card>
          <h3 style={{ marginBottom: '1rem', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Jobs by Department
          </h3>
          <DonutChart data={deptData} width={200} height={200} />
        </Card>
      </div>
    </div>
  );
}
