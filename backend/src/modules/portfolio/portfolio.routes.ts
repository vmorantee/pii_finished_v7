import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { allowRoles } from '../../middleware/role.middleware.js';
import { UserRole } from '../../generated/prisma/index.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { createPortfolioController, listMyPortfolioController } from './portfolio.controller.js';
import { validateAndPublishPortfolioItem, unpublishPortfolioItem } from './portfolio-validation.service.js';

export const portfolioRoutes = Router();

portfolioRoutes.use(requireAuth);

portfolioRoutes.post('/', allowRoles(UserRole.APPLICANT), asyncHandler(createPortfolioController));
portfolioRoutes.get('/me', allowRoles(UserRole.APPLICANT), asyncHandler(listMyPortfolioController));


portfolioRoutes.patch('/:id/publish', allowRoles(UserRole.APPLICANT), asyncHandler(async (req, res) => {
  const item = await validateAndPublishPortfolioItem(req.user!.id, req.params.id);
  res.json(item);
}));


portfolioRoutes.patch('/:id/unpublish', allowRoles(UserRole.APPLICANT), asyncHandler(async (req, res) => {
  const item = await unpublishPortfolioItem(req.user!.id, req.params.id);
  res.json(item);
}));

export default portfolioRoutes;
