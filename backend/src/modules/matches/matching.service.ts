import { prisma } from '../../config/prisma.js';

export async function calculateMatchScore(applicantProfileId: string, postingId: string): Promise<number> {
  const applicant = await prisma.applicantProfile.findUnique({
    where: { id: applicantProfileId },
    include: { skills: { include: { skill: true } }, attendanceEntries: true },
  });

  const posting = await prisma.internshipPosting.findUnique({
    where: { id: postingId },
    include: { skills: { include: { skill: true } } },
  });

  if (!applicant || !posting) return 0;

  let score = 0;
  const maxSkillsScore = posting.skills.length > 0 ? posting.skills.length * 10 : 10;

  
  const applicantSkillMap = new Map(applicant.skills.map((s) => [s.skill.name.toLowerCase(), s.level]));

  for (const ps of posting.skills) {
    const applicantLevel = applicantSkillMap.get(ps.skill.name.toLowerCase());
    if (applicantLevel !== undefined) {
      const levelMatch = Math.min(applicantLevel / ps.level, 1);
      score += 10 * levelMatch;
    }
  }

  
  score += applicant.attendanceEntries.filter((a) => a.status === 'COMPLETED').length * 5;

  
  return Math.min(100, (score / (maxSkillsScore + 20)) * 100);
}

export async function findMatchesForApplicant(applicantProfileId: string) {
  const openPostings = await prisma.internshipPosting.findMany({
    where: { status: 'OPEN' },
    include: { skills: { include: { skill: true } } },
  });

  const matches = await Promise.all(
    openPostings.map(async (posting) => ({
      postingId: posting.id,
      score: await calculateMatchScore(applicantProfileId, posting.id),
      posting,
    })),
  );

  
  for (const match of matches) {
    const existingApp = await prisma.application.findFirst({
      where: { applicantProfileId, postingId: match.postingId },
    });

    if (existingApp) {
      await prisma.application.update({
        where: { id: existingApp.id },
        data: { matchScore: match.score },
      });
    }
  }

  return matches.sort((a, b) => b.score - a.score);
}

export async function findMatchesForPosting(postingId: string) {
  const posting = await prisma.internshipPosting.findUnique({
    where: { id: postingId },
    include: { applications: true, skills: { include: { skill: true } } },
  });

  if (!posting) return [];

  const applicants = await prisma.applicantProfile.findMany({
    include: { skills: { include: { skill: true } }, attendanceEntries: true },
  });

  const matches = await Promise.all(
    applicants.map(async (applicant) => ({
      applicantId: applicant.id,
      score: await calculateMatchScore(applicant.id, postingId),
      applicant,
    })),
  );

  return matches.sort((a, b) => b.score - a.score);
}
