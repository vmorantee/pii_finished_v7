import { ApplicationStatus, UserRole, PostingStatus, AttendanceStatus } from '../../generated/prisma/index.js';
import { prisma } from '../../config/prisma.js';
import { HttpError } from '../../utils/httpError.js';
import { calculateMatchScore } from '../matches/matches.service.js';

export async function createApplication(userId: string, postingId: string, motivation = '') {
  const profile = await prisma.applicantProfile.findUnique({
    where: { userId },
    include: { skills: { include: { skill: true } } },
  });
  if (!profile) {
    throw new HttpError(404, 'Applicant profile not found');
  }

  const posting = await prisma.internshipPosting.findUnique({
    where: { id: postingId },
    include: { skills: { include: { skill: true } } },
  });
  if (!posting) {
    throw new HttpError(404, 'Posting not found');
  }

  if (posting.status !== 'OPEN') {
    throw new HttpError(400, 'Posting is not open');
  }

  return prisma.application.create({
    data: {
      applicantProfileId: profile.id,
      postingId,
      matchScore: calculateMatchScore(profile, posting),
      motivation,
    },
    include: {
      posting: {
        include: {
          company: true,
          skills: { include: { skill: true } },
        },
      },
      applicantProfile: {
        include: {
          user: true,
          skills: { include: { skill: true } },
        },
      },
    },
  });
}

export async function getMyApplications(userId: string) {
  const profile = await prisma.applicantProfile.findUnique({ where: { userId } });
  if (!profile) {
    throw new HttpError(404, 'Applicant profile not found');
  }

  return prisma.application.findMany({
    where: { applicantProfileId: profile.id },
    include: {
      posting: {
        include: {
          company: true,
          skills: { include: { skill: true } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function updateApplicationStatus(
  userId: string,
  role: UserRole,
  applicationId: string,
  status: ApplicationStatus,
  closePosting = false,
) {
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: {
      posting: {
        include: {
          company: true,
          skills: { include: { skill: true } },
        },
      },
    },
  });

  if (!application) {
    throw new HttpError(404, 'Application not found');
  }

  if (role === UserRole.COMPANY && application.posting.company.userId !== userId) {
    throw new HttpError(403, 'Not allowed');
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.application.update({
      where: { id: applicationId },
      data: { status },
      include: {
        applicantProfile: {
          include: {
            user: true,
            skills: { include: { skill: true } },
          },
        },
        posting: {
          include: {
            company: true,
            skills: { include: { skill: true } },
          },
        },
      },
    });

    if (status === ApplicationStatus.ACCEPTED) {
      // Check if attendance already exists
      const existingAttendance = await tx.attendanceEntry.findFirst({
        where: {
          applicantProfileId: application.applicantProfileId,
          postingId: application.postingId,
        }
      });

      if (!existingAttendance) {
        await tx.attendanceEntry.create({
          data: {
            applicantProfileId: application.applicantProfileId,
            postingId: application.postingId,
            role: application.posting.title,
            startDate: new Date(),
            status: AttendanceStatus.IN_PROGRESS,
          }
        });
      }

      if (closePosting) {
        await tx.internshipPosting.update({
          where: { id: application.postingId },
          data: { status: PostingStatus.CLOSED }
        });
      }
    }

    return updated;
  });
}

async function getApplicationForAccess(userId: string, role: UserRole, applicationId: string) {
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: {
      applicantProfile: { include: { user: true } },
      posting: { include: { company: true } },
    },
  });

  if (!application) {
    throw new HttpError(404, 'Application not found');
  }

  const isApplicantOwner = application.applicantProfile.userId === userId;
  const isCompanyOwner = application.posting.company.userId === userId;
  const isAdmin = role === UserRole.ADMIN;

  if (!isApplicantOwner && !isCompanyOwner && !isAdmin) {
    throw new HttpError(403, 'Not allowed');
  }

  return application;
}

export async function updateApplication(
  userId: string,
  role: UserRole,
  applicationId: string,
  data: { motivation?: string },
) {
  const application = await getApplicationForAccess(userId, role, applicationId);

  if (role !== UserRole.ADMIN && application.applicantProfile.userId !== userId) {
    throw new HttpError(403, 'Only the applicant can edit application details');
  }

  return prisma.application.update({
    where: { id: applicationId },
    data: {
      motivation: data.motivation ?? application.motivation,
    },
    include: {
      posting: {
        include: {
          company: true,
          skills: { include: { skill: true } },
        },
      },
      applicantProfile: {
        include: {
          user: true,
          skills: { include: { skill: true } },
        },
      },
    },
  });
}

export async function deleteApplication(userId: string, role: UserRole, applicationId: string) {
  const application = await getApplicationForAccess(userId, role, applicationId);

  if (role !== UserRole.ADMIN && application.applicantProfile.userId !== userId) {
    throw new HttpError(403, 'Only the applicant can delete their application');
  }

  await prisma.application.delete({ where: { id: applicationId } });
}

export async function getApplicationMessages(userId: string, role: UserRole, applicationId: string) {
  await getApplicationForAccess(userId, role, applicationId);

  return prisma.applicationMessage.findMany({
    where: { applicationId },
    include: {
      sender: {
        select: {
          id: true,
          name: true,
          role: true,
        },
      },
    },
    orderBy: { createdAt: 'asc' },
  });
}

export async function sendApplicationMessage(
  userId: string,
  role: UserRole,
  applicationId: string,
  body: string,
) {
  await getApplicationForAccess(userId, role, applicationId);

  const cleaned = body.trim();
  if (!cleaned) {
    throw new HttpError(400, 'Message body is required');
  }

  return prisma.applicationMessage.create({
    data: {
      applicationId,
      senderId: userId,
      body: cleaned,
    },
    include: {
      sender: {
        select: {
          id: true,
          name: true,
          role: true,
        },
      },
    },
  });
}
