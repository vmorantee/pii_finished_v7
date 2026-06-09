import { UserRole } from '../../generated/prisma/index.js';
import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { allowRoles } from '../../middleware/role.middleware.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import {
  createPostingController,
  deletePostingController,
  getPostingController,
  listPostingsController,
  updatePostingController,
} from './postings.controller.js';

export const postingsRoutes = Router();

postingsRoutes.use(requireAuth);
postingsRoutes.get('/', asyncHandler(listPostingsController));
postingsRoutes.get('/:id', asyncHandler(getPostingController));
postingsRoutes.post('/', allowRoles(UserRole.COMPANY), asyncHandler(createPostingController));
postingsRoutes.patch('/:id', allowRoles(UserRole.COMPANY), asyncHandler(updatePostingController));
postingsRoutes.delete('/:id', allowRoles(UserRole.COMPANY), asyncHandler(deletePostingController));
