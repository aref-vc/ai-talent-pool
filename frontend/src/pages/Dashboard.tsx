import { useMemo } from 'react';
import { Header } from '../components/layout/Header';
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
  const { data: discoveredTools, loading: toolsLoading } = useApi(() => api.getDiscoveredTools(3, 50), []);
  const { data: departments, loading: deptsLoading } = useApi(() => api.getByDepartment(), []);
  const { data: companyAnalytics } = useApi(() => api.getByCompany(), []);

  const topToolsData = useMemo(() => {
    if (!discoveredTools) return [];
    return discoveredTools.slice(0, 12).map(t => ({ name: t.name, value: t.percentage }));
  }, [discoveredTools]);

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

  const loading = overviewLoading || toolsLoading || deptsLoading;

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <Spinner size={40} />
      </div>
    );
  }

  return (
    <div>
      <Header title="AI Talent Pool Analysis" subtitle="Job market insights from top AI companies" />

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        <StatCard value={overview?.total_jobs || 0} label="Total Jobs" />
        <StatCard value={overview?.total_companies || 8} label="Companies" />
        <StatCard value={discoveredTools?.length || 0} label="Tools Discovered" />
        <StatCard value={`${overview?.remote_percentage || 0}%`} label="Remote Roles" />
      </div>

      {/* Charts Row 1 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <Card>
          <h3 style={{ marginBottom: '1rem', fontSize: '1rem', fontWeight: 600 }}>Tools & Technologies</h3>
          <BarChart data={topToolsData} width={480} height={360} />
        </Card>
        <Card>
          <h3 style={{ marginBottom: '1rem', fontSize: '1rem', fontWeight: 600 }}>Company Comparison</h3>
          {radarData.data.length > 0 && (
            <RadarChart data={radarData.data} labels={radarData.labels} width={360} height={320} />
          )}
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <Card>
          <h3 style={{ marginBottom: '1rem', fontSize: '1rem', fontWeight: 600 }}>Jobs by Department</h3>
          <DonutChart data={deptData} width={200} height={200} />
        </Card>
        <Card>
          <h3 style={{ marginBottom: '1rem', fontSize: '1rem', fontWeight: 600 }}>Quick Actions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <button
              onClick={() => api.runScraper()}
              style={{
                padding: '0.75rem 1rem',
                background: 'var(--accent-gradient)',
                color: 'white',
                borderRadius: 'var(--border-radius-sm)',
                fontWeight: 500,
              }}
            >
              Run Full Scrape
            </button>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              Last scrape updates all 8 company job boards and refreshes skill analytics.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
