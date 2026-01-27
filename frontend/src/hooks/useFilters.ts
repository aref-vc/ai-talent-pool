import { useState, useMemo } from 'react';

export interface Filters {
  company: string | null;
  department: string | null;
  skill: string | null;
  remoteOnly: boolean;
}

export function useFilters() {
  const [filters, setFilters] = useState<Filters>({
    company: null,
    department: null,
    skill: null,
    remoteOnly: false,
  });

  const actions = useMemo(() => ({
    setCompany: (company: string | null) => setFilters(f => ({ ...f, company })),
    setDepartment: (department: string | null) => setFilters(f => ({ ...f, department })),
    setSkill: (skill: string | null) => setFilters(f => ({ ...f, skill })),
    setRemoteOnly: (remoteOnly: boolean) => setFilters(f => ({ ...f, remoteOnly })),
    reset: () => setFilters({ company: null, department: null, skill: null, remoteOnly: false }),
  }), []);

  return { filters, ...actions };
}
