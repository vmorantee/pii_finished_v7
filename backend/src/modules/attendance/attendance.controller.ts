import type { Request, Response } from 'express';
import { createAttendanceEntry, getAttendanceForApplicant, updateAttendanceStatus } from './attendance.service.js';

export async function createAttendanceController(req: Request, res: Response) {
  const companyUserId = req.user!.id;
  const data = req.body;

  const entry = await createAttendanceEntry(companyUserId, data);
  res.status(201).json(entry);
}

export async function updateAttendanceStatusController(req: Request, res: Response) {
  const companyUserId = req.user!.id;
  const { id } = req.params;
  const { status } = req.body;

  const entry = await updateAttendanceStatus(companyUserId, id, status);
  res.json(entry);
}

export async function getApplicantAttendanceController(req: Request, res: Response) {
  const userId = req.user!.id;
  const entries = await getAttendanceForApplicant(userId);
  res.json(entries);
}
