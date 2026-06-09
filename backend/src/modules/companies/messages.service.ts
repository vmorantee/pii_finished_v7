import { prisma } from '../../config/prisma.js';
import { HttpError } from '../../utils/httpError.js';

export async function listMessages(companyId: string, applicationId?: string) {
  const where: any = { companyId };
  if (applicationId) where.applicationId = applicationId;

  return prisma.companyMessage.findMany({ where, orderBy: { createdAt: 'asc' }, include: { sender: { select: { id: true, name: true, role: true } } } });
}

export async function postMessage(companyId: string, senderId: string, body: string, applicationId?: string) {
  
  const company = await prisma.companyProfile.findUnique({ where: { id: companyId } });
  if (!company) throw new HttpError(404, 'Company not found');

  const message = await prisma.companyMessage.create({ data: { companyId, senderId, body: String(body), applicationId: applicationId ?? null } });
  return prisma.companyMessage.findUnique({ where: { id: message.id }, include: { sender: { select: { id: true, name: true, role: true } } } });
}
