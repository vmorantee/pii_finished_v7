import axios from 'axios';

export type UserRole = 'APPLICANT' | 'COMPANY' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'TERMINATED';
export type CompanyApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type ApplicationStatus = 'PENDING' | 'INTERVIEW' | 'ACCEPTED' | 'REJECTED';
export type PostingStatus = 'OPEN' | 'CLOSED' | 'FILLED';

export type Skill = {
  id: string;
  name: string;
  isCustom: boolean;
};

export type SkillLevel = {
  skillId: string;
  level: number;
};

export type SelectedSkill = SkillLevel & {
  name: string;
};

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  status: UserStatus;
  companyProfileId?: string;
  applicantProfileId?: string;
};

export type Posting = {
  id: string;
  title: string;
  description: string;
  capacity: number;
  status: PostingStatus;
  skills: Array<{
    level: number;
    skill: Skill;
  }>;
  company?: {
    id: string;
    companyName: string;
    industry: string;
    photoUrl?: string;
  };
};

export type MatchResult = {
  posting?: Posting;
  applicant?: {
    id: string;
    skills: Array<{
      level: number;
      skill: Skill;
    }>;
    education?: string;
    user: AuthUser;
  };
  score: number;
};

export const http = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api',
});

http.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? window.localStorage.getItem('sdceToken') : null;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export const api = {
  register: (payload: {
    email: string;
    password: string;
    name: string;
    role: Exclude<UserRole, 'ADMIN'>;
    companyName?: string;
    industry?: string;
  }) => http.post('/auth/register', payload).then((res) => res.data),

  login: (payload: { email: string; password: string }) => (
    http.post('/auth/login', payload).then((res) => res.data)
  ),

  me: () => http.get('/auth/me').then((res) => res.data),

  updateApplicant: (payload: {
    education: string;
    photoUrl?: string;
    skills: SkillLevel[];
    externalProjects: Array<{
      title: string;
      technologies: string[];
      githubUrl?: string;
      description?: string;
      source?: string;
    }>;
  }) => http.patch('/applicants/me', payload).then((res) => res.data),

  syncProjects: (externalProjects: Array<{ title: string; technologies: string[] }>) => (
    http.post('/applicants/sync-projects', { externalProjects }).then((res) => res.data)
  ),

  applicantProfile: () => http.get('/applicants/me').then((res) => res.data),
  applicantMatches: () => http.get<MatchResult[]>('/applicants/matches').then((res) => res.data),
  applicantApplications: () => http.get('/applications/me').then((res) => res.data),

  listPostings: () => http.get('/postings').then((res) => res.data),
  createPosting: (payload: {
    title: string;
    description: string;
    skills: SkillLevel[];
    capacity: number;
    status: PostingStatus;
  }) => http.post('/postings', payload).then((res) => res.data),

  updatePosting: (id: string, payload: Partial<Posting>) => (
    http.patch(`/postings/${id}`, payload).then((res) => res.data)
  ),

  deletePosting: (id: string) => http.delete(`/postings/${id}`),
  createApplication: (payload: { postingId: string; motivation?: string }) => (
    http.post('/applications', payload).then((res) => res.data)
  ),
  updateApplication: (id: string, payload: { motivation: string }) => (
    http.patch(`/applications/${id}`, payload).then((res) => res.data)
  ),
  deleteApplication: (id: string) => http.delete(`/applications/${id}`),
  applicationMessages: (id: string) => (
    http.get(`/applications/${id}/messages`).then((res) => res.data)
  ),
  sendApplicationMessage: (id: string, body: string) => (
    http.post(`/applications/${id}/messages`, { body }).then((res) => res.data)
  ),
  searchSkills: (search: string) => (
    http.get<Skill[]>('/skills', { params: { search } }).then((res) => res.data)
  ),
  createSkill: (name: string) => http.post<Skill>('/skills', { name }).then((res) => res.data),

  companyProfile: () => http.get('/companies/me').then((res) => res.data),
  updateCompany: (payload: { companyName: string; industry: string; description: string; photoUrl?: string }) => (
    http.patch('/companies/me', payload).then((res) => res.data)
  ),
  postingApplicants: (postingId: string) => (
    http.get(`/companies/postings/${postingId}/applicants`).then((res) => res.data)
  ),

  getPublicApplicant: (id: string) => http.get(`/applicants/public/${id}`).then((res) => res.data),
  getPublicCompany: (companyId: string) => http.get(`/companies/public/${companyId}`).then((res) => res.data),
  listCompanyContacts: (companyId: string) => http.get(`/companies/${companyId}/contacts`).then((res) => res.data),
  createCompanyContact: (companyId: string, payload: any) => http.post(`/companies/${companyId}/contacts`, payload).then((res) => res.data),
  listCompanyMessages: (companyId: string, applicationId?: string) => http.get(`/companies/${companyId}/messages`, { params: { applicationId } }).then((res) => res.data),
  postCompanyMessage: (companyId: string, payload: { body: string; applicationId?: string }) => http.post(`/companies/${companyId}/messages`, payload).then((res) => res.data),

  updateApplicationStatus: (id: string, status: ApplicationStatus, closePosting = false) => (
    http.patch(`/applications/${id}/status`, { status, closePosting }).then((res) => res.data)
  ),

  updateAttendanceStatus: (id: string, status: string) => (
    http.patch(`/attendance/${id}/status`, { status }).then((res) => res.data)
  ),

  postingMatches: (postingId: string) => http.get<MatchResult[]>(`/matches/posting/${postingId}`).then((res) => res.data),
  
  
  listMyPortfolio: () => http.get('/portfolio/me').then((res) => res.data),
  createPortfolioItem: (payload: { title: string; description: string; sourceUrl: string }) => http.post('/portfolio', payload).then((res) => res.data),
  publishPortfolioItem: (itemId: string) => http.patch(`/portfolio/${itemId}/publish`).then((res) => res.data),
  unpublishPortfolioItem: (itemId: string) => http.patch(`/portfolio/${itemId}/unpublish`).then((res) => res.data),

  
  createReview: (payload: { applicationId: string; rating: number; body: string }) => http.post('/reviews', payload).then((res) => res.data),
  checkReviewRequired: (applicationId: string) => http.get(`/reviews/application/${applicationId}/required`).then((res) => res.data),

  listMyAttendance: () => http.get('/attendance/me').then((res) => res.data),
  createAttendanceEntry: (payload: {
    applicantProfileId: string;
    postingId: string;
    role: string;
    startDate: string;
    endDate?: string;
    hours?: number;
  }) => http.post('/attendance', payload).then((res) => res.data),

  adminStats: () => http.get('/admin/stats').then((res) => res.data),
  recalculateMatches: () => http.post('/admin/matching/recalculate').then((res) => res.data),
  ingestProjects: () => http.post('/admin/integrations/projects/ingest').then((res) => res.data),
  adminAccounts: () => http.get('/admin/accounts').then((res) => res.data),
  makeAdmin: (userId: string) => (
    http.patch(`/admin/users/${userId}/role`, { role: 'ADMIN' }).then((res) => res.data)
  ),
  terminateUser: (userId: string) => (
    http.patch(`/admin/users/${userId}/terminate`).then((res) => res.data)
  ),
  updateCompanyApproval: (companyProfileId: string, approvalStatus: CompanyApprovalStatus) => (
    http.patch(`/admin/companies/${companyProfileId}/approval`, { approvalStatus }).then((res) => res.data)
  ),
  overridePlacement: (applicationId: string, status: ApplicationStatus) => (
    http.patch(`/admin/applications/${applicationId}/override`, { status }).then((res) => res.data)
  ),
};
