import { UserRole } from '../../generated/prisma/index.js';
import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { allowRoles } from '../../middleware/role.middleware.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import {
  applicationMessagesController,
  createApplicationController,
  deleteApplicationController,
  myApplicationsController,
  sendApplicationMessageController,
  updateApplicationController,
  updateApplicationStatusController,
} from './applications.controller.js';

export const applicationsRoutes = Router();

applicationsRoutes.use(requireAuth);
applicationsRoutes.post('/', allowRoles(UserRole.APPLICANT), asyncHandler(createApplicationController));
applicationsRoutes.get('/me', allowRoles(UserRole.APPLICANT), asyncHandler(myApplicationsController));
applicationsRoutes.patch('/:id', allowRoles(UserRole.APPLICANT, UserRole.ADMIN), asyncHandler(updateApplicationController));
applicationsRoutes.delete('/:id', allowRoles(UserRole.APPLICANT, UserRole.ADMIN), asyncHandler(deleteApplicationController));
applicationsRoutes.get('/:id/messages', asyncHandler(applicationMessagesController));
applicationsRoutes.post('/:id/messages', asyncHandler(sendApplicationMessageController));
applicationsRoutes.patch('/:id/status', allowRoles(UserRole.COMPANY, UserRole.ADMIN), asyncHandler(updateApplicationStatusController));
