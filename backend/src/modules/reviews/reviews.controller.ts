import type { Request, Response } from 'express';
import {
  createReview,
  getReviewsForApplication,
  moderateReview,
} from './reviews.service.js';

export async function createReviewController(req: Request, res: Response) {
  const userId = req.user!.id;
  const { applicationId, rating, body, difficultyTag, cultureTag } = req.body;

  const review = await createReview(userId, String(applicationId), { rating, body, difficultyTag, cultureTag });

  
  const { authorId, ...publicFields } = review as any;

  res.status(201).json(publicFields);
}

export async function getReviewsForApplicationController(req: Request, res: Response) {
  const applicationId = String(req.params.id);
  const reviews = await getReviewsForApplication(applicationId);

  
  const sanitized = reviews.map((r: any) => {
    const { authorId, ...rest } = r;
    return rest;
  });

  res.json(sanitized);
}

export async function moderateReviewController(req: Request, res: Response) {
  const reviewId = String(req.params.id);
  const { action } = req.body; 

  const updated = await moderateReview(reviewId, req.user!.id, action);
  res.json(updated);
}
