import { CompanyApprovalStatus } from '../../generated/prisma/index.js';
import { prisma } from '../../config/prisma.js';
import { HttpError } from '../../utils/httpError.js';

export async function getCompanyProfile(userId: string) {
  const profile = await prisma.companyProfile.findUnique({
    where: { userId },
    include: {
      postings: {
        include: {
          skills: { include: { skill: true } },
          applications: {
            include: {
              applicantProfile: {
                include: {
                  user: true,
                  skills: { include: { skill: true } },
                  attendanceEntries: true,
                },
              },
            },
            orderBy: { matchScore: 'desc' },
          },
        },
      },
    },
  });

  if (!profile) {
    throw new HttpError(404, 'Company profile not found');
  }

  return profile;
}

export async function getCompanyProfileById(companyId: string) {
  const profile = await prisma.companyProfile.findUnique({
    where: { id: companyId },
    include: {
      postings: {
        include: {
          skills: { include: { skill: true } },
          attendanceEntries: {
            include: {
              applicantProfile: {
                include: { user: true }
              }
            }
          }
        },
      },
      contacts: true,
    },
  });

  if (!profile) {
    throw new HttpError(404, 'Company profile not found');
  }

  return profile;
}

export async function updateCompanyProfile(
  userId: string,
  data: { companyName?: string; industry?: string; description?: string; photoUrl?: string },
) {
  await getCompanyProfile(userId);

  return prisma.companyProfile.update({
    where: { userId },
    data,
  });
}

export async function getApplicantsForPosting(userId: string, postingId: string) {
  const company = await getCompanyProfile(userId);

  if (company.approvalStatus !== CompanyApprovalStatus.APPROVED) {
    throw new HttpError(403, 'Company account is not approved yet');
  }

  const posting = await prisma.internshipPosting.findFirst({
    where: {
      id: postingId,
      companyId: company.id,
    },
    include: {
      applications: {
        include: {
          applicantProfile: {
            include: {
              user: true,
              skills: { include: { skill: true } },
            },
          },
        },
        orderBy: { matchScore: 'desc' },
      },
    },
  });

  if (!posting) {
    throw new HttpError(404, 'Posting not found');
  }

  return posting.applications;
}
