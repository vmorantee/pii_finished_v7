import type { Request, Response } from 'express';
import { getCompanyProfileById } from './companies.service.js';

export async function getPublicCompanyController(req: Request, res: Response) {
  const companyId = String(req.params.companyId);
  const profile = await getCompanyProfileById(companyId);
  res.json(profile);
}
