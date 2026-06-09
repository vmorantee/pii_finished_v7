import type { Request, Response } from 'express';
import {
  browseBestMatches,
  getApplicantProfile,
  syncExternalProjects,
  updateApplicantProfile,
  getApplicantProfileById,
} from './applicants.service.js';

export async function getApplicantProfileByIdController(req: Request, res: Response) {
  res.json(await getApplicantProfileById(req.params.id));
}

export async function getMyApplicantProfileController(req: Request, res: Response) {
  res.json(await getApplicantProfile(req.user!.id));
}

export async function updateMyApplicantProfileController(req: Request, res: Response) {
  res.json(await updateApplicantProfile(req.user!.id, req.body));
}

export async function syncExternalProjectsController(req: Request, res: Response) {
  res.json(await syncExternalProjects(req.user!.id, req.body.externalProjects || []));
}

export async function applicantBestMatchesController(req: Request, res: Response) {
  res.json(await browseBestMatches(req.user!.id));
}
