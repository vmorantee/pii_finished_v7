import { prisma } from '../../config/prisma.js';

export async function getMandatoryReviewStatus(applicationId: string) {
  const app = await prisma.application.findUnique({
    where: { id: applicationId },
    include: { reviews: true, posting: true },
  });

  if (!app) return { needsReview: false, reason: 'not_found' };

  
  const hasCompletedAttendance = await prisma.attendanceEntry.findFirst({
    where: { postingId: app.postingId, applicantProfileId: app.applicantProfileId, status: 'COMPLETED' },
  });

  if (hasCompletedAttendance && app.reviews.length === 0) {
    return { needsReview: true, reason: 'internship_completed_no_review' };
  }

  return { needsReview: false, reason: 'ok' };
}

export async function getApplicantDashboardGates(userId: string) {
  const profile = await prisma.applicantProfile.findUnique({
    where: { userId },
    include: { applications: { include: { reviews: true, posting: true } } },
  });

  if (!profile) return { canAccessDashboard: true };

  const blockedApps = await Promise.all(
    profile.applications.map(async (app) => {
      const gating = await getMandatoryReviewStatus(app.id);
      return gating;
    }),
  );

  const blocked = blockedApps.some((g) => g.needsReview);

  return {
    canAccessDashboard: !blocked,
    blockedReasons: blockedApps.filter((g) => g.needsReview),
  };
}
