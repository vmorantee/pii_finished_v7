import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { allowRoles } from '../../middleware/role.middleware.js';
import { UserRole } from '../../generated/prisma/index.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { createAttendanceController, getApplicantAttendanceController, updateAttendanceStatusController } from './attendance.controller.js';

export const attendanceRoutes = Router();

attendanceRoutes.use(requireAuth);


attendanceRoutes.post('/', allowRoles(UserRole.COMPANY, UserRole.ADMIN), asyncHandler(createAttendanceController));
attendanceRoutes.patch('/:id/status', allowRoles(UserRole.COMPANY), asyncHandler(updateAttendanceStatusController));


attendanceRoutes.get('/me', allowRoles(UserRole.APPLICANT), asyncHandler(getApplicantAttendanceController));

export default attendanceRoutes;
