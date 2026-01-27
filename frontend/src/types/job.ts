export interface Job {
  id: string;
  title: string;
  company: string;
  department: string;
  location: string;
  url: string;
  is_remote: boolean;
  posted_at?: string;
  skills: string[];
}

export interface JobDetail extends Job {
  description: string;
  requirements: string[];
}
