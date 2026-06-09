import { CompanyApprovalStatus, PostingStatus, UserRole } from '../../generated/prisma/index.js';
import { prisma } from '../../config/prisma.js';
import { HttpError } from '../../utils/httpError.js';
import { getMatchesForApplicant } from '../matches/matches.service.js';
import { assertSkillLevel } from '../skills/skills.service.js';

type SkillLevelInput = {
  skillId: string;
  level: number;
};

type PostingInput = {
  title: string;
  description: string;
  skills: SkillLevelInput[];
  capacity: number;
  status?: PostingStatus;
  salaryRange?: string;
  period?: string;
  location?: string;
};

export async function listPostings(userId?: string, role?: UserRole) {
  if (userId && role === UserRole.APPLICANT) {
    const profile = await prisma.applicantProfile.findUnique({ where: { userId } });
    if (profile) {
      return getMatchesForApplicant(profile.id);
    }
  }

  return prisma.internshipPosting.findMany({
    include: {
      company: true,
      skills: { include: { skill: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getPosting(id: string) {
  const posting = await prisma.internshipPosting.findUnique({
    where: { id },
    include: {
      company: true,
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
  });

  if (!posting) {
    throw new HttpError(404, 'Posting not found');
  }

  return posting;
}

export async function createPosting(userId: string, input: PostingInput) {
  const company = await prisma.companyProfile.findUnique({ where: { userId } });
  if (!company) {
    throw new HttpError(404, 'Company profile not found');
  }

  if (company.approvalStatus !== CompanyApprovalStatus.APPROVED) {
    throw new HttpError(403, 'Company account is not approved yet');
  }

  const skillInputs = (input.skills || []).map((item) => ({
    skillId: item.skillId,
    level: Number(item.level),
  }));

  skillInputs.forEach((item) => assertSkillLevel(item.level));

  return prisma.internshipPosting.create({
    data: {
      companyId: company.id,
      title: input.title,
      description: input.description,
      capacity: Number(input.capacity),
      status: input.status || PostingStatus.OPEN,
      salaryRange: input.salaryRange,
      period: input.period,
      location: input.location,
      skills: {
        create: skillInputs.map((item) => ({
          skillId: item.skillId,
          level: item.level,
        })),
      },
    },
    include: {
      company: true,
      skills: { include: { skill: true } },
    },
  });
}

export async function updatePosting(userId: string, id: string, input: Partial<PostingInput>) {
  const company = await prisma.companyProfile.findUnique({ where: { userId } });
  if (!company) {
    throw new HttpError(404, 'Company profile not found');
  }

  if (company.approvalStatus !== CompanyApprovalStatus.APPROVED) {
    throw new HttpError(403, 'Company account is not approved yet');
  }

  const posting = await prisma.internshipPosting.findFirst({
    where: { id, companyId: company.id },
  });

  if (!posting) {
    throw new HttpError(404, 'Posting not found');
  }

  const skillInputs = input.skills?.map((item) => ({
    skillId: item.skillId,
    level: Number(item.level),
  }));

  skillInputs?.forEach((item) => assertSkillLevel(item.level));

  await prisma.$transaction(async (tx) => {
    await tx.internshipPosting.update({
      where: { id },
      data: {
        title: input.title,
        description: input.description,
        capacity: input.capacity === undefined ? undefined : Number(input.capacity),
        status: input.status,
        salaryRange: input.salaryRange,
        period: input.period,
        location: input.location,
      },
    });

    if (skillInputs) {
      await tx.postingSkill.deleteMany({ where: { postingId: id } });

      if (skillInputs.length) {
        await tx.postingSkill.createMany({
          data: skillInputs.map((item) => ({
            postingId: id,
            skillId: item.skillId,
            level: item.level,
          })),
          skipDuplicates: true,
        });
      }
    }
  });

  return prisma.internshipPosting.findUniqueOrThrow({
    where: { id },
    include: {
      company: true,
      skills: { include: { skill: true } },
    },
  });
}

export async function deletePosting(userId: string, id: string) {
  const company = await prisma.companyProfile.findUnique({ where: { userId } });
  if (!company) {
    throw new HttpError(404, 'Company profile not found');
  }

  if (company.approvalStatus !== CompanyApprovalStatus.APPROVED) {
    throw new HttpError(403, 'Company account is not approved yet');
  }

  const posting = await prisma.internshipPosting.findFirst({
    where: { id, companyId: company.id },
  });

  if (!posting) {
    throw new HttpError(404, 'Posting not found');
  }

  await prisma.internshipPosting.delete({ where: { id } });
}
