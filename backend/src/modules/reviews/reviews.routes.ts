import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { allowRoles } from '../../middleware/role.middleware.js';
import { UserRole } from '../../generated/prisma/index.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import {
  createReviewController,
  getReviewsForApplicationController,
  moderateReviewController,
} from './reviews.controller.js';
import { getMandatoryReviewStatus } from './review-gating.service.js';

export const reviewsRoutes = Router();

reviewsRoutes.use(requireAuth);


reviewsRoutes.post('/', allowRoles(UserRole.APPLICANT), asyncHandler(createReviewController));


reviewsRoutes.get('/application/:id/required', allowRoles(UserRole.APPLICANT), asyncHandler(async (req, res) => {
  const gating = await getMandatoryReviewStatus(req.params.id);
  res.json(gating);
}));


reviewsRoutes.get('/application/:id', allowRoles(UserRole.COMPANY, UserRole.ADMIN), asyncHandler(getReviewsForApplicationController));


reviewsRoutes.patch('/:id/moderate', allowRoles(UserRole.ADMIN), asyncHandler(moderateReviewController));

export default reviewsRoutes;
