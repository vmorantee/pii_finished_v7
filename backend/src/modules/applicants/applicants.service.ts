import type { Prisma } from '../../generated/prisma/index.js';
import { prisma } from '../../config/prisma.js';
import { HttpError } from '../../utils/httpError.js';
import { getMatchesForApplicant } from '../matches/matches.service.js';
import { assertSkillLevel } from '../skills/skills.service.js';

type SkillLevelInput = {
  skillId: string;
  level: number;
};

export async function getApplicantProfile(userId: string) {
  const profile = await prisma.applicantProfile.findUnique({
    where: { userId },
    include: {
      user: true,
      skills: {
        include: { skill: true },
        orderBy: { skill: { name: 'asc' } },
      },
      applications: {
        include: {
          posting: {
            include: {
              company: true,
              skills: { include: { skill: true } },
            },
          },
          reviews: true,
        },
        orderBy: { createdAt: 'desc' },
      },
      attendanceEntries: {
        include: {
          posting: {
            include: {
              company: true,
              applications: {
                include: { reviews: true }
              }
            }
          }
        },
        orderBy: { startDate: 'desc' }
      }
    },
  });

  if (!profile) {
    throw new HttpError(404, 'Applicant profile not found');
  }

  return profile;
}

export async function updateApplicantProfile(
  userId: string,
  data: {
    education?: string;
    photoUrl?: string;
    skills?: SkillLevelInput[];
    externalProjects?: Prisma.InputJsonValue;
  },
) {
  const profile = await getApplicantProfile(userId);
  const skillInputs = data.skills?.map((item) => ({
    skillId: item.skillId,
    level: Number(item.level),
  }));

  skillInputs?.forEach((item) => assertSkillLevel(item.level));

  await prisma.$transaction(async (tx) => {
    await tx.applicantProfile.update({
      where: { userId },
      data: {
        education: data.education,
        photoUrl: data.photoUrl,
        externalProjects: data.externalProjects,
      },
    });

    if (skillInputs) {
      await tx.applicantSkill.deleteMany({
        where: { applicantProfileId: profile.id },
      });

      if (skillInputs.length) {
        await tx.applicantSkill.createMany({
          data: skillInputs.map((item) => ({
            applicantProfileId: profile.id,
            skillId: item.skillId,
            level: item.level,
          })),
          skipDuplicates: true,
        });
      }
    }
  });

  return getApplicantProfile(userId);
}

export async function syncExternalProjects(userId: string, externalProjects: Prisma.InputJsonValue) {
  return updateApplicantProfile(userId, { externalProjects });
}

export async function browseBestMatches(userId: string) {
  const profile = await getApplicantProfile(userId);
  return getMatchesForApplicant(profile.id);
}

export async function getApplicantProfileById(applicantProfileId: string) {
  const profile = await prisma.applicantProfile.findUnique({
    where: { id: applicantProfileId },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        }
      },
      skills: {
        include: { skill: true },
        orderBy: { skill: { name: 'asc' } },
      },
      attendanceEntries: {
        include: {
          posting: {
            include: { company: true }
          }
        },
        orderBy: { startDate: 'desc' }
      },
      portfolioItems: {
        where: { published: true }
      }
    },
  });

  if (!profile) {
    throw new HttpError(404, 'Applicant profile not found');
  }

  return profile;
}
