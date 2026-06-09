import { UserRole } from '../../generated/prisma/index.js';
import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { allowRoles } from '../../middleware/role.middleware.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import {
  applicantsForPostingController,
  getCompanyProfileController,
  updateCompanyProfileController,
} from './companies.controller.js';

import { getPublicCompanyController } from './companies.public.controller.js';

export const companiesRoutes = Router();


companiesRoutes.get('/public/:companyId', asyncHandler(getPublicCompanyController));

companiesRoutes.use(requireAuth, allowRoles(UserRole.COMPANY));
companiesRoutes.get('/me', asyncHandler(getCompanyProfileController));
companiesRoutes.patch('/me', asyncHandler(updateCompanyProfileController));
companiesRoutes.get('/postings/:postingId/applicants', asyncHandler(applicantsForPostingController));
