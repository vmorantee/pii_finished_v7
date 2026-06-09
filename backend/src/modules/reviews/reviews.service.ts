import { prisma } from '../../config/prisma.js';
import { HttpError } from '../../utils/httpError.js';

export async function createReview(authorUserId: string, applicationId: string, data: { rating: number; body?: string; difficultyTag?: string; cultureTag?: string }) {
  const application = await prisma.application.findUnique({ where: { id: applicationId }, include: { applicantProfile: true } });

  if (!application) {
    throw new HttpError(404, 'Application not found');
  }

  
  if (application.applicantProfile.userId !== authorUserId) {
    throw new HttpError(403, 'Not allowed to review this application');
  }

  const review = await prisma.review.create({
    data: {
      applicationId,
      authorId: authorUserId,
      rating: data.rating,
      body: data.body,
      difficultyTag: data.difficultyTag,
      cultureTag: data.cultureTag,
      anonymous: true,
    },
  });

  return review;
}

export async function getReviewsForApplication(applicationId: string) {
  const reviews = await prisma.review.findMany({ where: { applicationId }, orderBy: { createdAt: 'desc' } });

  return reviews;
}

export async function moderateReview(reviewId: string, moderatorId: string, action: string) {
  const review = await prisma.review.findUnique({ where: { id: reviewId } });

  if (!review) {
    throw new HttpError(404, 'Review not found');
  }

  const updates: any = { moderated: true, moderatedBy: moderatorId, moderatedAt: new Date() };

  if (action === 'remove') {
    updates.status = 'REMOVED';
  } else if (action === 'flag') {
    updates.status = 'FLAGGED';
  } else {
    updates.status = 'ACTIVE';
  }

  return prisma.review.update({ where: { id: reviewId }, data: updates });
}
