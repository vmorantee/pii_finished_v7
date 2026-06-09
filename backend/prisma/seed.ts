import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import {
  ApplicationStatus,
  CompanyApprovalStatus,
  PostingStatus,
  PrismaClient,
  UserRole,
  UserStatus,
} from '../src/generated/prisma/index.js';
import { hashPassword } from '../src/utils/password.js';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/sdce_internships?schema=public',
});

const prisma = new PrismaClient({ adapter });

const verifiedSkills = [
  'HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Next.js', 'Vue.js', 'Angular', 'Node.js', 'Express',
  'NestJS', 'Python', 'Django', 'FastAPI', 'Java', 'Spring Boot', 'Go', 'Rust', 'PostgreSQL', 'MySQL',
  'MongoDB', 'Redis', 'Docker', 'Kubernetes', 'AWS', 'Google Cloud', 'Git', 'GitHub', 'Figma'
];

type SkillInput = {
  name: string;
  level: number;
};

function skillId(skillMap: Map<string, string>, name: string) {
  const id = skillMap.get(name);
  if (!id) throw new Error(`Missing seeded skill: ${name}`);
  return id;
}

async function resetSkillLevels(
  ownerId: string,
  skills: SkillInput[],
  skillMap: Map<string, string>,
  target: 'applicant' | 'posting',
) {
  if (target === 'applicant') {
    await prisma.applicantSkill.deleteMany({ where: { applicantProfileId: ownerId } });
    await prisma.applicantSkill.createMany({
      data: skills.map((item) => ({
        applicantProfileId: ownerId,
        skillId: skillId(skillMap, item.name),
        level: item.level,
      })),
      skipDuplicates: true,
    });
    return;
  }

  await prisma.postingSkill.deleteMany({ where: { postingId: ownerId } });
  await prisma.postingSkill.createMany({
    data: skills.map((item) => ({
      postingId: ownerId,
      skillId: skillId(skillMap, item.name),
      level: item.level,
    })),
    skipDuplicates: true,
  });
}

async function main() {
  const passwordHash = await hashPassword('pass123');

  // Admin
  await prisma.user.upsert({
    where: { email: 'admin@sdce.test' },
    update: { role: UserRole.ADMIN, status: UserStatus.ACTIVE, passwordHash },
    create: { email: 'admin@sdce.test', name: 'SDCE Admin', role: UserRole.ADMIN, passwordHash },
  });

  // Skills
  await Promise.all(
    verifiedSkills.map((name) => (
      prisma.skill.upsert({
        where: { name },
        update: { isCustom: false },
        create: { name, isCustom: false },
      })
    )),
  );

  const skillRows = await prisma.skill.findMany({ select: { id: true, name: true } });
  const skillMap = new Map(skillRows.map((s) => [s.name, s.id]));

  // Applicants user1..10
  const applicantProfiles = [];
  for (let i = 1; i <= 10; i++) {
    const email = `user${i}@test.pl`;
    const user = await prisma.user.upsert({
      where: { email },
      update: { passwordHash, role: UserRole.APPLICANT, status: UserStatus.ACTIVE },
      create: { email, name: `Student ${i}`, role: UserRole.APPLICANT, passwordHash },
    });

    const profile = await prisma.applicantProfile.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        education: `University of Technology - Degree ${i % 3 + 1}`,
        externalProjects: [
          { title: `Project ${i}A`, technologies: ['React', 'TypeScript'], source: 'e-Portfolio' },
          { title: `Project ${i}B`, technologies: ['Node.js', 'PostgreSQL'], source: 'Academic' },
        ],
      },
    });
    applicantProfiles.push({ user, profile });

    await resetSkillLevels(profile.id, [
      { name: 'React', level: Math.floor(Math.random() * 3) + 2 },
      { name: 'TypeScript', level: Math.floor(Math.random() * 3) + 2 },
      { name: 'Node.js', level: Math.floor(Math.random() * 3) + 2 },
    ], skillMap, 'applicant');
  }

  // Companies company1..5
  for (let i = 1; i <= 5; i++) {
    const email = `company${i}@test.pl`;
    const user = await prisma.user.upsert({
      where: { email },
      update: { passwordHash, role: UserRole.COMPANY, status: UserStatus.ACTIVE },
      create: { email, name: `Recruiter ${i}`, role: UserRole.COMPANY, passwordHash },
    });

    const company = await prisma.companyProfile.upsert({
      where: { userId: user.id },
      update: { approvalStatus: CompanyApprovalStatus.APPROVED },
      create: {
        userId: user.id,
        companyName: `Global Tech ${i} Inc.`,
        industry: i % 2 === 0 ? 'Software House' : 'FinTech',
        description: `Global Tech ${i} is a leading provider of digital solutions. We value innovation and student growth.`,
        approvalStatus: CompanyApprovalStatus.APPROVED,
      },
    });

    // Contacts
    await prisma.companyContact.create({
      data: {
        companyId: company.id,
        name: `Contact Person ${i}`,
        email: `contact@company${i}.test`,
        phone: `+48 123 456 78${i}`,
        title: 'HR Manager',
      }
    });

    // Postings
    const posting = await prisma.internshipPosting.create({
      data: {
        companyId: company.id,
        title: `${i % 2 === 0 ? 'Frontend' : 'Backend'} Developer Intern`,
        description: `Join our team to work on high-impact ${i % 2 === 0 ? 'user interfaces' : 'cloud infrastructure'}.`,
        capacity: 3,
        status: PostingStatus.OPEN,
        salaryRange: i % 2 === 0 ? '3000 - 5000 PLN' : '4000 - 6000 PLN',
        location: i % 2 === 0 ? 'Remote' : 'Warsaw',
        period: '3 months',
      }
    });

    await resetSkillLevels(posting.id, [
      { name: i % 2 === 0 ? 'React' : 'Node.js', level: 3 },
      { name: 'TypeScript', level: 2 },
    ], skillMap, 'posting');

    // Applications
    for (let j = 0; j < 2; j++) {
      const applicantIdx = (i + j) % 10;
      const applicant = applicantProfiles[applicantIdx];
      const application = await prisma.application.create({
        data: {
          applicantProfileId: applicant.profile.id,
          postingId: posting.id,
          status: j === 0 ? ApplicationStatus.INTERVIEW : ApplicationStatus.PENDING,
          matchScore: 85 + Math.random() * 15,
          motivation: `Interested in ${posting.title} at ${company.companyName}.`,
        }
      });

      await prisma.applicationMessage.create({
        data: {
          applicationId: application.id,
          senderId: applicant.user.id,
          body: `Hi, when can I expect a feedback?`,
        }
      });
      await prisma.applicationMessage.create({
        data: {
          applicationId: application.id,
          senderId: user.id,
          body: `Hello! We are reviewing your profile.`,
        }
      });
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
