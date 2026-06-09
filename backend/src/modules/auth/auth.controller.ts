import type { Request, Response } from 'express';
import { login, getMe, register } from './auth.service.js';

export async function registerController(req: Request, res: Response) {
  const result = await register(req.body);
  res.status(201).json(result);
}

export async function loginController(req: Request, res: Response) {
  const result = await login(req.body.email, req.body.password);
  res.json(result);
}

export async function meController(req: Request, res: Response) {
  const result = await getMe(req.user!.id);
  res.json(result);
}
