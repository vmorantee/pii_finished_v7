import type { NextFunction, Request, Response } from 'express';
import type { UserRole } from '../generated/prisma/index.js';

export function allowRoles(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Missing user context' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Not allowed' });
    }

    return next();
  };
}
