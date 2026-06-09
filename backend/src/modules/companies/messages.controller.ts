import type { Request, Response } from 'express';
import { listMessages, postMessage } from './messages.service.js';

export async function listMessagesController(req: Request, res: Response) {
  const companyId = String(req.params.companyId);
  const applicationId = req.query.applicationId ? String(req.query.applicationId) : undefined;
  const messages = await listMessages(companyId, applicationId);
  res.json(messages);
}

export async function postMessageController(req: Request, res: Response) {
  const companyId = String(req.params.companyId);
  const senderId = req.user!.id;
  const { body, applicationId } = req.body;
  const msg = await postMessage(companyId, senderId, body, applicationId ? String(applicationId) : undefined);
  res.status(201).json(msg);
}
