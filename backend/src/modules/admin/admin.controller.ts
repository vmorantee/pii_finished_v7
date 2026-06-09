import type { Request, Response } from 'express';
import {
  getPlacementStats,
  ingestExternalProjects,
  listAccounts,
  overridePlacement,
  recalculateAllApplicationScores,
  terminateAccount,
  updateCompanyApproval,
  updateUserRole,
} from './admin.service.js';

export async function statsController(req: Request, res: Response) {
  res.json(await getPlacementStats());
}

export async function overridePlacementController(req: Request, res: Response) {
  res.json(await overridePlacement(String(req.params.id), req.body.status));
}

export async function listAccountsController(req: Request, res: Response) {
  res.json(await listAccounts());
}

export async function updateUserRoleController(req: Request, res: Response) {
  res.json(await updateUserRole(String(req.params.id), req.body.role));
}

export async function terminateAccountController(req: Request, res: Response) {
  res.json(await terminateAccount(req.user!.id, String(req.params.id)));
}

export async function updateCompanyApprovalController(req: Request, res: Response) {
  res.json(await updateCompanyApproval(String(req.params.id), req.body.approvalStatus));
}

export async function recalculateMatchingController(req: Request, res: Response) {
  res.json(await recalculateAllApplicationScores());
}

export async function ingestProjectsController(req: Request, res: Response) {
  res.json(await ingestExternalProjects());
}
