import { prisma } from '../../config/prisma.js';
import { HttpError } from '../../utils/httpError.js';

function cleanName(name: string) {
  return name.trim().replace(/\s+/g, ' ');
}

export function assertSkillLevel(level: number) {
  if (!Number.isInteger(level) || level < 1 || level > 5) {
    throw new HttpError(400, 'Skill level must be an integer from 1 to 5');
  }
}

export async function searchSkills(search = '') {
  const query = cleanName(search);

  return prisma.skill.findMany({
    where: query
      ? {
        name: {
          contains: query,
          mode: 'insensitive',
        },
      }
      : undefined,
    orderBy: { name: 'asc' },
    take: 20,
  });
}

export async function createSkill(name: string) {
  const cleaned = cleanName(name);

  if (!cleaned) {
    throw new HttpError(400, 'Skill name is required');
  }

  const existing = await prisma.skill.findFirst({
    where: {
      name: {
        equals: cleaned,
        mode: 'insensitive',
      },
    },
  });

  if (existing) {
    return existing;
  }

  return prisma.skill.create({
    data: {
      name: cleaned,
      isCustom: true,
    },
  });
}
