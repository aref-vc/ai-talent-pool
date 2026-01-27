import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';

export function AppLayout() {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main
        style={{
          flex: 1,
          marginLeft: 'var(--sidebar-width)',
          padding: '2rem',
          background: 'var(--bg-primary)',
        }}
      >
        <Outlet />
      </main>
    </div>
  );
}
