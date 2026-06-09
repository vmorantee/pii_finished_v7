import { prisma } from '../../config/prisma.js';
import { HttpError } from '../../utils/httpError.js';

export async function listContacts(companyId: string) {
  return prisma.companyContact.findMany({ where: { companyId }, orderBy: { createdAt: 'asc' } });
}

export async function createContact(userId: string, companyId: string, data: any) {
  
  const company = await prisma.companyProfile.findUnique({ where: { userId } });

  if (!company || company.id !== companyId) {
    
    const admin = await prisma.user.findUnique({ where: { id: userId } });
    if (admin?.role !== 'ADMIN') throw new HttpError(403, 'Not allowed');
  }

  return prisma.companyContact.create({ data: {
    companyId,
    name: String(data.name || ''),
    email: data.email || null,
    phone: data.phone || null,
    title: data.title || null,
  }});
}

export async function deleteContact(userId: string, companyId: string, id: string) {
  const company = await prisma.companyProfile.findUnique({ where: { userId } });

  if (!company || company.id !== companyId) {
    const admin = await prisma.user.findUnique({ where: { id: userId } });
    if (admin?.role !== 'ADMIN') throw new HttpError(403, 'Not allowed');
  }

  await prisma.companyContact.deleteMany({ where: { id, companyId } });
}
