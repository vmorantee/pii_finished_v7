import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { loginController, meController, registerController } from './auth.controller.js';

export const authRoutes = Router();

authRoutes.post('/register', asyncHandler(registerController));
authRoutes.post('/login', asyncHandler(loginController));
authRoutes.get('/me', requireAuth, asyncHandler(meController));
