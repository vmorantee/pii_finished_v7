import { AttendanceStatus, Prisma } from '../../generated/prisma/index.js';
import { prisma } from '../../config/prisma.js';
import { HttpError } from '../../utils/httpError.js';

export async function createAttendanceEntry(companyUserId: string, data: any) {
  const { applicantProfileId, postingId, role, startDate, endDate, hours } = data;

  
  const posting = await prisma.internshipPosting.findUnique({ where: { id: postingId }, include: { company: true } });

  if (!posting) throw new HttpError(404, 'Posting not found');

  const companyProfile = await prisma.companyProfile.findUnique({ where: { userId: companyUserId } });

  if (!companyProfile || posting.companyId !== companyProfile.id) {
    throw new HttpError(403, 'Not allowed to add attendance for this posting');
  }

  const entry = await prisma.attendanceEntry.create({ data: { applicantProfileId, postingId, role, startDate: new Date(startDate), endDate: endDate ? new Date(endDate) : undefined, hours, status: 'IN_PROGRESS' } });

  return entry;
}

export async function updateAttendanceStatus(companyUserId: string, entryId: string, status: AttendanceStatus) {
  const entry = await prisma.attendanceEntry.findUnique({
    where: { id: entryId },
    include: { posting: { include: { company: true } } }
  });

  if (!entry) throw new HttpError(404, 'Attendance entry not found');

  if (entry.posting.company.userId !== companyUserId) {
    throw new HttpError(403, 'Not allowed to update this attendance entry');
  }

  return prisma.attendanceEntry.update({
    where: { id: entryId },
    data: { 
      status,
      endDate: status === AttendanceStatus.COMPLETED ? new Date() : undefined
    }
  });
}

export async function getAttendanceForApplicant(userId: string) {
  const profile = await prisma.applicantProfile.findUnique({ where: { userId } });

  if (!profile) throw new HttpError(404, 'Applicant profile not found');

  return prisma.attendanceEntry.findMany({ 
    where: { applicantProfileId: profile.id }, 
    include: { 
      posting: { 
        include: { 
          company: true,
          applications: {
            where: { applicantProfileId: profile.id }
          }
        } 
      } 
    },
    orderBy: { startDate: 'desc' } 
  });
}
