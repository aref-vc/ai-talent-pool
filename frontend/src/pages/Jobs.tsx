import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Spinner } from '../components/common/Spinner';
import { useApi } from '../hooks/useApi';
import { api } from '../services/api';

export function Jobs() {
  const [companyFilter, setCompanyFilter] = useState<string>('');
  const [remoteOnly, setRemoteOnly] = useState(false);

  const { data: jobs, loading } = useApi(
    () => api.getJobs({ company: companyFilter || undefined, remote_only: remoteOnly }),
    [companyFilter, remoteOnly]
  );
  const { data: companies } = useApi(() => api.getCompanies(), []);

  const filteredJobs = useMemo(() => {
    if (!jobs) return [];
    return jobs;
  }, [jobs]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <Spinner size={40} />
      </div>
    );
  }

  return (
    <div>
      <Header title="Jobs" subtitle={`${filteredJobs.length} open positions across ${companies?.length || 8} companies`} />

      {/* Filters */}
      <Card style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <select
            value={companyFilter}
            onChange={e => setCompanyFilter(e.target.value)}
            style={{
              padding: '0.5rem 1rem',
              background: 'var(--bg-tertiary)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--border-radius-sm)',
              color: 'var(--text-primary)',
              fontSize: '0.875rem',
            }}
          >
            <option value="">All Companies</option>
            {companies?.map(c => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </select>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={remoteOnly}
              onChange={e => setRemoteOnly(e.target.checked)}
              style={{ accentColor: 'var(--accent-primary)' }}
            />
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Remote only</span>
          </label>
        </div>
      </Card>

      {/* Jobs List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {filteredJobs.map(job => (
          <Card key={job.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                <Link
                  to={`/jobs/${job.id}`}
                  style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    textDecoration: 'none',
                  }}
                >
                  {job.title}
                </Link>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                  <span>{job.company}</span>
                  <span>{job.location}</span>
                  <span>{job.department}</span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                  {job.is_remote && <Badge variant="success">Remote</Badge>}
                  {job.skills.slice(0, 5).map(skill => (
                    <Badge key={skill}>{skill}</Badge>
                  ))}
                  {job.skills.length > 5 && (
                    <Badge variant="default">{`+${job.skills.length - 5}`}</Badge>
                  )}
                </div>
              </div>
              <a
                href={job.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  padding: '0.5rem 1rem',
                  background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--border-radius-sm)',
                  color: 'var(--accent-primary)',
                  fontSize: '0.875rem',
                  textDecoration: 'none',
                }}
              >
                Apply
              </a>
            </div>
          </Card>
        ))}
      </div>

      {filteredJobs.length === 0 && (
        <Card>
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
            No jobs found. Try running a scrape to fetch the latest positions.
          </p>
        </Card>
      )}
    </div>
  );
}
