import type { Request, Response } from 'express';
import { createPortfolioItem, listPortfolioForUser } from './portfolio.service.js';

export async function createPortfolioController(req: Request, res: Response) {
  const userId = req.user!.id;
  const data = req.body;

  const item = await createPortfolioItem(userId, data);
  res.status(201).json(item);
}

export async function listMyPortfolioController(req: Request, res: Response) {
  const userId = req.user!.id;
  const items = await listPortfolioForUser(userId);
  res.json(items);
}
