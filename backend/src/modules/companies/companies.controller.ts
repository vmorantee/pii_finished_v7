import type { Request, Response } from 'express';
import {
  getApplicantsForPosting,
  getCompanyProfile,
  updateCompanyProfile,
} from './companies.service.js';

export async function getCompanyProfileController(req: Request, res: Response) {
  res.json(await getCompanyProfile(req.user!.id));
}

export async function updateCompanyProfileController(req: Request, res: Response) {
  res.json(await updateCompanyProfile(req.user!.id, req.body));
}

export async function applicantsForPostingController(req: Request, res: Response) {
  res.json(await getApplicantsForPosting(req.user!.id, String(req.params.postingId)));
}
