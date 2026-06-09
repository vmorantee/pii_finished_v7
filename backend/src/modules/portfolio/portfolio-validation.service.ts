import { prisma } from '../../config/prisma.js';
import { HttpError } from '../../utils/httpError.js';

async function verifyUrl(url: string): Promise<boolean> {
  try {
    const response = await fetch(url, { method: 'HEAD', timeout: 5000 });
    return response.ok;
  } catch {
    return false;
  }
}

export async function validateAndPublishPortfolioItem(userId: string, portfolioItemId: string) {
  const profile = await prisma.applicantProfile.findUnique({ where: { userId } });
  if (!profile) throw new HttpError(404, 'Applicant profile not found');

  const item = await prisma.portfolioItem.findUnique({ where: { id: portfolioItemId } });
  if (!item || item.applicantProfileId !== profile.id) throw new HttpError(403, 'Not allowed');

  const verified = await verifyUrl(item.sourceUrl);
  if (!verified) throw new HttpError(400, 'Source URL is not valid or unreachable');

  return prisma.portfolioItem.update({
    where: { id: portfolioItemId },
    data: { sourceVerified: true, published: true },
  });
}

export async function unpublishPortfolioItem(userId: string, portfolioItemId: string) {
  const profile = await prisma.applicantProfile.findUnique({ where: { userId } });
  if (!profile) throw new HttpError(404, 'Applicant profile not found');

  const item = await prisma.portfolioItem.findUnique({ where: { id: portfolioItemId } });
  if (!item || item.applicantProfileId !== profile.id) throw new HttpError(403, 'Not allowed');

  return prisma.portfolioItem.update({
    where: { id: portfolioItemId },
    data: { published: false },
  });
}
