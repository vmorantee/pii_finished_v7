import type { NextFunction, Request, Response } from 'express';
import { UserStatus } from '../generated/prisma/index.js';
import { prisma } from '../config/prisma.js';
import { verifyToken } from '../utils/jwt.js';

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ message: 'Missing token' });
  }

  try {
    const payload = verifyToken(token);

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      include: { applicantProfile: true, companyProfile: true },
    });

    if (!user || user.status === UserStatus.TERMINATED) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    
    req.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      status: user.status,
      applicantProfileId: user.applicantProfile?.id,
      companyProfileId: user.companyProfile?.id,
      applicantProfile: user.applicantProfile ?? undefined,
      companyProfile: user.companyProfile ?? undefined,
    };

    return next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
}
