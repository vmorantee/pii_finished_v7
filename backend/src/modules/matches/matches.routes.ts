import { UserRole } from '../../generated/prisma/index.js';
import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { allowRoles } from '../../middleware/role.middleware.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import {
  applicantMatchesController,
  postingMatchesController,
} from './matches.controller.js';
import { findMatchesForApplicant } from './matching.service.js';

export const matchesRoutes = Router();

matchesRoutes.use(requireAuth);


matchesRoutes.get('/posting/:id', allowRoles(UserRole.COMPANY, UserRole.ADMIN), asyncHandler(postingMatchesController));


matchesRoutes.get('/applicant/my-matches', allowRoles(UserRole.APPLICANT), asyncHandler(async (req, res) => {
  const matches = await findMatchesForApplicant(req.user!.applicantProfileId || '');
  res.json(matches);
}));


matchesRoutes.get('/applicant/:id', allowRoles(UserRole.APPLICANT, UserRole.ADMIN), asyncHandler(applicantMatchesController));
