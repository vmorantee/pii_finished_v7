import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { allowRoles } from '../../middleware/role.middleware.js';
import { UserRole } from '../../generated/prisma/index.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { listMessagesController, postMessageController } from './messages.controller.js';

export const messagesRoutes = Router({ mergeParams: true });


messagesRoutes.get('/', requireAuth, allowRoles(UserRole.COMPANY, UserRole.APPLICANT, UserRole.ADMIN), asyncHandler(listMessagesController));


messagesRoutes.post('/', requireAuth, allowRoles(UserRole.COMPANY, UserRole.APPLICANT, UserRole.ADMIN), asyncHandler(postMessageController));

export default messagesRoutes;
