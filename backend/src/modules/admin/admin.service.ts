import {
  ApplicationStatus,
  CompanyApprovalStatus,
  UserRole,
  UserStatus,
} from '../../generated/prisma/index.js';
import { prisma } from '../../config/prisma.js';
import { HttpError } from '../../utils/httpError.js';
import { recalculateAllApplicationScores } from '../matches/matches.service.js';

export async function getPlacementStats() {
  const [users, postings, applications, accepted, rejected, pending, interview] = await Promise.all([
    prisma.user.count(),
    prisma.internshipPosting.count(),
    prisma.application.count(),
    prisma.application.count({ where: { status: ApplicationStatus.ACCEPTED } }),
    prisma.application.count({ where: { status: ApplicationStatus.REJECTED } }),
    prisma.application.count({ where: { status: ApplicationStatus.PENDING } }),
    prisma.application.count({ where: { status: ApplicationStatus.INTERVIEW } }),
  ]);

  return {
    users,
    postings,
    applications,
    byStatus: {
      pending,
      interview,
      accepted,
      rejected,
    },
    placementRate: applications ? Math.round((accepted / applications) * 1000) / 10 : 0,
  };
}

export async function overridePlacement(applicationId: string, status: ApplicationStatus) {
  return prisma.application.update({
    where: { id: applicationId },
    data: { status },
    include: {
      applicantProfile: { include: { user: true } },
      posting: { include: { company: true } },
    },
  });
}

export async function listAccounts() {
  return prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      applicantProfile: true,
      companyProfile: true,
    },
  });
}

export async function updateUserRole(userId: string, role: UserRole) {
  if (!Object.values(UserRole).includes(role)) {
    throw new HttpError(400, 'Invalid role');
  }

  return prisma.user.update({
    where: { id: userId },
    data: { role },
    include: {
      applicantProfile: true,
      companyProfile: true,
    },
  });
}

export async function terminateAccount(adminId: string, userId: string) {
  if (adminId === userId) {
    throw new HttpError(400, 'Admins cannot terminate their own account');
  }

  return prisma.user.update({
    where: { id: userId },
    data: { status: UserStatus.TERMINATED },
  });
}

export async function updateCompanyApproval(companyProfileId: string, approvalStatus: CompanyApprovalStatus) {
  if (!Object.values(CompanyApprovalStatus).includes(approvalStatus)) {
    throw new HttpError(400, 'Invalid company approval status');
  }

  return prisma.companyProfile.update({
    where: { id: companyProfileId },
    data: { approvalStatus },
    include: { user: true },
  });
}

export async function ingestExternalProjects() {
  const applicants = await prisma.applicantProfile.findMany();

  const mockProjects = [
    {
      title: 'SDCE Global Hackathon Entry',
      technologies: ['React', 'TypeScript', 'Node.js'],
      description: 'A cross-platform dashboard for monitoring Erasmus+ placements.',
      source: 'e-Portfolio Integration',
    },
    {
      title: 'Academic Research: Distributed Systems',
      technologies: ['Rust', 'Go', 'Docker'],
      description: 'Performance analysis of consensus algorithms in small-scale clusters.',
      source: 'Academic Records',
    },
  ];

  await Promise.all(applicants.map((applicant) => {
    const existing = Array.isArray(applicant.externalProjects) ? applicant.externalProjects : [];
    const titles = new Set(existing.map((p: any) => p.title));
    const toAdd = mockProjects.filter((p) => !titles.has(p.title));

    if (toAdd.length === 0) return Promise.resolve();

    return prisma.applicantProfile.update({
      where: { id: applicant.id },
      data: {
        externalProjects: [...existing, ...toAdd],
      },
    });
  }));

  return {
    ingested: applicants.length,
    message: `Injected SDCE projects into ${applicants.length} applicant profiles.`,
  };
}

export { recalculateAllApplicationScores };
