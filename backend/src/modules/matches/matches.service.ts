import type { Prisma } from '../../generated/prisma/index.js';
import { prisma } from '../../config/prisma.js';
import { HttpError } from '../../utils/httpError.js';

type ProjectRecord = {
  title?: string;
  technologies?: string[];
  skills?: string[];
};

function normalize(value: string) {
  return value.trim().toLowerCase();
}

type ApplicantForMatching = {
  externalProjects: Prisma.JsonValue | null;
  skills: Array<{
    level: number;
    skill: { name: string };
  }>;
};

type PostingForMatching = {
  skills: Array<{
    level: number;
    skill: { name: string };
  }>;
};

function projectSkills(projects: Prisma.JsonValue | null) {
  if (!Array.isArray(projects)) return new Set<string>();

  const values = projects.flatMap((project) => {
    const record = project as ProjectRecord;
    return [...(record.technologies || []), ...(record.skills || [])];
  });

  return new Set(values.map(normalize));
}

export function calculateMatchScore(
  applicant: ApplicantForMatching,
  posting: PostingForMatching,
) {
  if (!posting.skills.length) return 0;

  const applicantLevels = new Map(
    applicant.skills.map((item) => [normalize(item.skill.name), item.level]),
  );
  const externalSkills = projectSkills(applicant.externalProjects);

  const total = posting.skills.reduce((sum, requiredSkill) => {
    const key = normalize(requiredSkill.skill.name);
    const applicantLevel = applicantLevels.get(key) || 0;
    const requiredLevel = Math.max(requiredSkill.level, 1);
    const levelRatio = Math.min(applicantLevel / requiredLevel, 1);
    const projectBoost = externalSkills.has(key) ? 0.2 : 0;

    return sum + Math.min(levelRatio + projectBoost, 1);
  }, 0);

  return Math.round((total / posting.skills.length) * 1000) / 10;
}

export async function getMatchesForPosting(postingId: string) {
  const posting = await prisma.internshipPosting.findUnique({
    where: { id: postingId },
    include: {
      company: true,
      skills: { include: { skill: true } },
    },
  });

  if (!posting) {
    throw new HttpError(404, 'Posting not found');
  }

  const applicants = await prisma.applicantProfile.findMany({
    include: {
      user: true,
      skills: { include: { skill: true } },
    },
  });

  return applicants
    .map((applicant) => ({
      applicant,
      score: calculateMatchScore(applicant, posting),
    }))
    .sort((a, b) => b.score - a.score);
}

export async function getMatchesForApplicant(applicantProfileId: string) {
  const applicant = await prisma.applicantProfile.findUnique({
    where: { id: applicantProfileId },
    include: {
      skills: { include: { skill: true } },
    },
  });

  if (!applicant) {
    throw new HttpError(404, 'Applicant not found');
  }

  const postings = await prisma.internshipPosting.findMany({
    where: { status: 'OPEN' },
    include: {
      company: true,
      skills: { include: { skill: true } },
    },
  });

  return postings
    .map((posting) => ({
      posting,
      score: calculateMatchScore(applicant, posting),
    }))
    .sort((a, b) => b.score - a.score);
}

export async function recalculateAllApplicationScores() {
  const applications = await prisma.application.findMany({
    include: {
      applicantProfile: {
        include: { skills: { include: { skill: true } } },
      },
      posting: {
        include: { skills: { include: { skill: true } } },
      },
    },
  });

  await Promise.all(applications.map((application) => (
    prisma.application.update({
      where: { id: application.id },
      data: {
        matchScore: calculateMatchScore(application.applicantProfile, application.posting),
      },
    })
  )));

  return { updated: applications.length };
}
