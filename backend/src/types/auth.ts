import type { UserRole, UserStatus } from '../generated/prisma/index.js';

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  status: UserStatus;

  
  applicantProfileId?: string;
  companyProfileId?: string;

  
  applicantProfile?: unknown;
  companyProfile?: unknown;
};
