import type { Request, Response } from 'express';
import { createSkill, searchSkills } from './skills.service.js';

export async function searchSkillsController(req: Request, res: Response) {
  res.json(await searchSkills(String(req.query.search || '')));
}

export async function createSkillController(req: Request, res: Response) {
  res.status(201).json(await createSkill(req.body.name));
}
