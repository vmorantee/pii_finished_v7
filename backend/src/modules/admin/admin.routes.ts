import { UserRole } from '../../generated/prisma/index.js';
import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { allowRoles } from '../../middleware/role.middleware.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import {
  ingestProjectsController,
  listAccountsController,
  overridePlacementController,
  recalculateMatchingController,
  statsController,
  terminateAccountController,
  updateCompanyApprovalController,
  updateUserRoleController,
} from './admin.controller.js';

export const adminRoutes = Router();

adminRoutes.use(requireAuth, allowRoles(UserRole.ADMIN));
adminRoutes.get('/stats', asyncHandler(statsController));
adminRoutes.get('/accounts', asyncHandler(listAccountsController));
adminRoutes.patch('/users/:id/role', asyncHandler(updateUserRoleController));
adminRoutes.patch('/users/:id/terminate', asyncHandler(terminateAccountController));
adminRoutes.patch('/companies/:id/approval', asyncHandler(updateCompanyApprovalController));
adminRoutes.patch('/applications/:id/override', asyncHandler(overridePlacementController));
adminRoutes.post('/matching/recalculate', asyncHandler(recalculateMatchingController));
adminRoutes.post('/integrations/projects/ingest', asyncHandler(ingestProjectsController));
