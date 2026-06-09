import { prisma } from '../../config/prisma.js';
import { HttpError } from '../../utils/httpError.js';

function isValidUrl(value: string) {
  try {
    
    
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

export async function createPortfolioItem(userId: string, data: any) {
  const profile = await prisma.applicantProfile.findUnique({ where: { userId } });

  if (!profile) throw new HttpError(404, 'Applicant profile not found');

  if (!data.sourceUrl || !isValidUrl(String(data.sourceUrl))) {
    throw new HttpError(400, 'Invalid sourceUrl');
  }

  const item = await prisma.portfolioItem.create({ data: {
    applicantProfileId: profile.id,
    title: String(data.title || ''),
    description: data.description || null,
    assets: data.assets ?? null,
    sourceUrl: String(data.sourceUrl),
    sourceVerified: false,
    published: Boolean(data.published ?? false),
  }});

  return item;
}

export async function listPortfolioForUser(userId: string) {
  const profile = await prisma.applicantProfile.findUnique({ where: { userId } });

  if (!profile) throw new HttpError(404, 'Applicant profile not found');

  return prisma.portfolioItem.findMany({ where: { applicantProfileId: profile.id }, orderBy: { createdAt: 'desc' } });
}
