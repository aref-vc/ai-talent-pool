import type { Job, JobDetail, Company, AnalyticsOverview, Skill, CompanyAnalytics, DepartmentAnalytics, SkillMatrixEntry, DiscoveredTool, CompanyDepartments, ToolCategory, CompanyTools, ToolCompanyMatrix } from '../types';

const API_BASE = '/api';

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`);
  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }
  return response.json();
}

export const api = {
  // Jobs
  getJobs: (params?: { company?: string; department?: string; skill?: string; remote_only?: boolean }) => {
    const searchParams = new URLSearchParams();
    if (params?.company) searchParams.set('company', params.company);
    if (params?.department) searchParams.set('department', params.department);
    if (params?.skill) searchParams.set('skill', params.skill);
    if (params?.remote_only) searchParams.set('remote_only', 'true');
    const query = searchParams.toString();
    return fetchJson<Job[]>(`/jobs${query ? `?${query}` : ''}`);
  },

  getJob: (id: string) => fetchJson<JobDetail>(`/jobs/${id}`),

  // Companies
  getCompanies: () => fetchJson<Company[]>('/companies'),
  getCompany: (id: string) => fetchJson<Company>(`/companies/${id}`),

  // Skills
  getSkills: () => fetchJson<Skill[]>('/skills'),
  getSkillsRanking: () => fetchJson<Skill[]>('/skills/ranking'),

  // Analytics
  getOverview: () => fetchJson<AnalyticsOverview>('/analytics/overview'),
  getByCompany: () => fetchJson<CompanyAnalytics[]>('/analytics/by-company'),
  getByDepartment: () => fetchJson<DepartmentAnalytics[]>('/analytics/by-department'),
  getSkillMatrix: () => fetchJson<SkillMatrixEntry[]>('/analytics/skill-matrix'),
  getCompanyDepartments: () => fetchJson<CompanyDepartments[]>('/analytics/company-departments'),
  getToolsByCategory: () => fetchJson<ToolCategory[]>('/analytics/tools-by-category'),
  getToolsByCompany: () => fetchJson<CompanyTools[]>('/analytics/tools-by-company'),
  getToolCompanyMatrix: (category?: string) =>
    fetchJson<ToolCompanyMatrix[]>(`/analytics/tool-company-matrix${category ? `?category=${category}` : ''}`),
  // Separated skills and tools
  getAnalyticsSkills: (minCount = 3, limit = 50) =>
    fetchJson<DiscoveredTool[]>(`/analytics/skills?min_count=${minCount}&limit=${limit}`),
  getAnalyticsTools: (minCount = 3, limit = 50) =>
    fetchJson<DiscoveredTool[]>(`/analytics/tools?min_count=${minCount}&limit=${limit}`),
  // Legacy combined endpoint
  getDiscoveredTools: (minCount = 3, limit = 100) =>
    fetchJson<DiscoveredTool[]>(`/analytics/discovered-tools?min_count=${minCount}&limit=${limit}`),

  // Scraper
  runScraper: () => fetch(`${API_BASE}/scraper/run`, { method: 'POST' }),
  runCompanyScraper: (company: string) => fetch(`${API_BASE}/scraper/run/${company}`, { method: 'POST' }),
  getScraperStatus: () => fetchJson<Record<string, { status: string; timestamp: string }>>('/scraper/status'),
};
