import type { Request, Response } from 'express';
import { listContacts, createContact, deleteContact } from './contacts.service.js';

export async function listContactsController(req: Request, res: Response) {
  const companyId = String(req.params.companyId);
  const contacts = await listContacts(companyId);
  res.json(contacts);
}

export async function createContactController(req: Request, res: Response) {
  const companyId = String(req.params.companyId);
  const userId = req.user!.id;
  const contact = await createContact(userId, companyId, req.body);
  res.status(201).json(contact);
}

export async function deleteContactController(req: Request, res: Response) {
  const companyId = String(req.params.companyId);
  const id = String(req.params.id);
  const userId = req.user!.id;
  await deleteContact(userId, companyId, id);
  res.status(204).send();
}
