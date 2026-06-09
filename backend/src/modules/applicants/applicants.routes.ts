import { UserRole } from '../../generated/prisma/index.js';
import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { allowRoles } from '../../middleware/role.middleware.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import {
  applicantBestMatchesController,
  getMyApplicantProfileController,
  syncExternalProjectsController,
  updateMyApplicantProfileController,
  getApplicantProfileByIdController,
} from './applicants.controller.js';

export const applicantsRoutes = Router();

applicantsRoutes.get('/public/:id', asyncHandler(getApplicantProfileByIdController));

applicantsRoutes.use(requireAuth, allowRoles(UserRole.APPLICANT));
applicantsRoutes.get('/me', asyncHandler(getMyApplicantProfileController));
applicantsRoutes.patch('/me', asyncHandler(updateMyApplicantProfileController));
applicantsRoutes.post('/sync-projects', asyncHandler(syncExternalProjectsController));
applicantsRoutes.get('/matches', asyncHandler(applicantBestMatchesController));
