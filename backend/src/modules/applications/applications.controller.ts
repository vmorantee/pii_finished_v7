import type { Request, Response } from 'express';
import {
  createApplication,
  deleteApplication,
  getApplicationMessages,
  getMyApplications,
  sendApplicationMessage,
  updateApplication,
  updateApplicationStatus,
} from './applications.service.js';

export async function createApplicationController(req: Request, res: Response) {
  res.status(201).json(await createApplication(
    req.user!.id,
    req.body.postingId,
    req.body.motivation || '',
  ));
}

export async function myApplicationsController(req: Request, res: Response) {
  res.json(await getMyApplications(req.user!.id));
}

export async function updateApplicationStatusController(req: Request, res: Response) {
  res.json(await updateApplicationStatus(
    req.user!.id,
    req.user!.role,
    String(req.params.id),
    req.body.status,
    req.body.closePosting,
  ));
}

export async function updateApplicationController(req: Request, res: Response) {
  res.json(await updateApplication(
    req.user!.id,
    req.user!.role,
    String(req.params.id),
    req.body,
  ));
}

export async function deleteApplicationController(req: Request, res: Response) {
  await deleteApplication(req.user!.id, req.user!.role, String(req.params.id));
  res.status(204).end();
}

export async function applicationMessagesController(req: Request, res: Response) {
  res.json(await getApplicationMessages(req.user!.id, req.user!.role, String(req.params.id)));
}

export async function sendApplicationMessageController(req: Request, res: Response) {
  res.status(201).json(await sendApplicationMessage(
    req.user!.id,
    req.user!.role,
    String(req.params.id),
    req.body.body || '',
  ));
}
