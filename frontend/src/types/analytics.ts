export interface AnalyticsOverview {
  total_jobs: number;
  total_companies: number;
  total_skills: number;
  remote_percentage: number;
}

export interface Skill {
  id: string;
  name: string;
  category: string;
  count: number;
  percentage: number;
}

export interface CompanyAnalytics {
  company: string;
  total_jobs: number;
  research_jobs: number;
  engineering_jobs: number;
  remote_jobs: number;
  senior_jobs: number;
}

export interface DepartmentAnalytics {
  department: string;
  count: number;
  percentage: number;
}

export interface SkillMatrixEntry {
  company: string;
  skill: string;
  count: number;
}

export interface DiscoveredTool {
  name: string;
  total_mentions: number;
  job_count: number;
  is_known: boolean;
  percentage: number;
}

export interface CompanyDepartments {
  company: string;
  total_jobs: number;
  categories: { name: string; value: number }[];
}

export interface ToolCategory {
  category: string;
  display_name: string;
  tools: { name: string; count: number }[];
  total: number;
}

export interface CompanyTools {
  company: string;
  categories: ToolCategory[];
}

export interface ToolCompanyMatrix {
  tool: string;
  companies: Record<string, number>;
  total: number;
}
