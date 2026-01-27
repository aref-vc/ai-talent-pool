import { useParams, Link } from 'react-router-dom';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Spinner } from '../components/common/Spinner';
import { useApi } from '../hooks/useApi';
import { api } from '../services/api';

export function JobDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: job, loading, error } = useApi(
    () => (id ? api.getJob(id) : Promise.reject('No ID')),
    [id]
  );

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <Spinner size={40} />
      </div>
    );
  }

  if (error || !job) {
    return (
      <Card>
        <p style={{ color: 'var(--error)' }}>Job not found</p>
        <Link to="/jobs" style={{ color: 'var(--accent-primary)', marginTop: '1rem', display: 'inline-block' }}>
          Back to Jobs
        </Link>
      </Card>
    );
  }

  return (
    <div>
      <Link to="/jobs" style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
        <span className="material-symbols-rounded" style={{ fontSize: '16px' }}>arrow_back</span>
        Back to Jobs
      </Link>

      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.25rem' }}>{job.title}</h1>
        <p style={{ color: 'var(--text-secondary)' }}>{job.company} - {job.location}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
        {/* Main Content */}
        <Card>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>Description</h3>
          <div
            style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}
            dangerouslySetInnerHTML={{ __html: job.description || 'No description available.' }}
          />
        </Card>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Card>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>Details</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Company</span>
                <p>{job.company}</p>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Department</span>
                <p>{job.department}</p>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Location</span>
                <p>{job.location}</p>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Remote</span>
                <p>{job.is_remote ? 'Yes' : 'No'}</p>
              </div>
            </div>
          </Card>

          <Card>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>Skills</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {job.skills.map(skill => (
                <Badge key={skill} variant="primary">{skill}</Badge>
              ))}
              {job.skills.length === 0 && (
                <span style={{ color: 'var(--text-muted)' }}>No skills extracted</span>
              )}
            </div>
          </Card>

          <a
            href={job.url}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'block',
              padding: '1rem',
              background: 'var(--accent-gradient)',
              borderRadius: 'var(--border-radius)',
              color: 'white',
              textAlign: 'center',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            Apply Now
          </a>
        </div>
      </div>
    </div>
  );
}
