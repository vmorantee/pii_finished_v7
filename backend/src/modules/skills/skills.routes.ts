import { UserRole } from '../../generated/prisma/index.js';
import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { allowRoles } from '../../middleware/role.middleware.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { createSkillController, searchSkillsController } from './skills.controller.js';

export const skillsRoutes = Router();

skillsRoutes.get('/', asyncHandler(searchSkillsController));
skillsRoutes.post('/', requireAuth, allowRoles(UserRole.APPLICANT, UserRole.COMPANY, UserRole.ADMIN), asyncHandler(createSkillController));
