import type { Request, Response } from 'express';
import {
  getMatchesForApplicant,
  getMatchesForPosting,
} from './matches.service.js';

export async function postingMatchesController(req: Request, res: Response) {
  res.json(await getMatchesForPosting(String(req.params.id)));
}

export async function applicantMatchesController(req: Request, res: Response) {
  res.json(await getMatchesForApplicant(String(req.params.id)));
}
