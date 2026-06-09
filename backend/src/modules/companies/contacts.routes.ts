import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { allowRoles } from '../../middleware/role.middleware.js';
import { UserRole } from '../../generated/prisma/index.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { listContactsController, createContactController, deleteContactController } from './contacts.controller.js';

export const contactsRoutes = Router({ mergeParams: true });


contactsRoutes.get('/', asyncHandler(listContactsController));


contactsRoutes.post('/', requireAuth, allowRoles(UserRole.COMPANY, UserRole.ADMIN), asyncHandler(createContactController));
contactsRoutes.delete('/:id', requireAuth, allowRoles(UserRole.COMPANY, UserRole.ADMIN), asyncHandler(deleteContactController));

export default contactsRoutes;
