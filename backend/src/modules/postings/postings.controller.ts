import type { Request, Response } from 'express';
import {
  createPosting,
  deletePosting,
  getPosting,
  listPostings,
  updatePosting,
} from './postings.service.js';

export async function listPostingsController(req: Request, res: Response) {
  res.json(await listPostings(req.user?.id, req.user?.role));
}

export async function getPostingController(req: Request, res: Response) {
  res.json(await getPosting(String(req.params.id)));
}

export async function createPostingController(req: Request, res: Response) {
  res.status(201).json(await createPosting(req.user!.id, req.body));
}

export async function updatePostingController(req: Request, res: Response) {
  res.json(await updatePosting(req.user!.id, String(req.params.id), req.body));
}

export async function deletePostingController(req: Request, res: Response) {
  await deletePosting(req.user!.id, String(req.params.id));
  res.status(204).end();
}
