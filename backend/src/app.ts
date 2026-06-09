import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { errorMiddleware } from './middleware/error.middleware.js';
import { adminRoutes } from './modules/admin/admin.routes.js';
import { applicantsRoutes } from './modules/applicants/applicants.routes.js';
import { applicationsRoutes } from './modules/applications/applications.routes.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { companiesRoutes } from './modules/companies/companies.routes.js';
import { contactsRoutes } from './modules/companies/contacts.routes.js';
import { messagesRoutes } from './modules/companies/messages.routes.js';
import { matchesRoutes } from './modules/matches/matches.routes.js';
import { postingsRoutes } from './modules/postings/postings.routes.js';
import { skillsRoutes } from './modules/skills/skills.routes.js';
import { reviewsRoutes } from './modules/reviews/reviews.routes.js';
import { attendanceRoutes } from './modules/attendance/attendance.routes.js';
import { portfolioRoutes } from './modules/portfolio/portfolio.routes.js';

export const app = express();

app.use(cors({ origin: env.frontendOrigin, credentials: true }));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

app.use('/api/auth', authRoutes);
app.use('/api/applicants', applicantsRoutes);
app.use('/api/companies', companiesRoutes);
app.use('/api/companies/:companyId/contacts', contactsRoutes);
app.use('/api/companies/:companyId/messages', messagesRoutes);
app.use('/api/postings', postingsRoutes);
app.use('/api/applications', applicationsRoutes);
app.use('/api/matches', matchesRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/skills', skillsRoutes);
app.use('/api/reviews', reviewsRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/portfolio', portfolioRoutes);

app.use(errorMiddleware);
