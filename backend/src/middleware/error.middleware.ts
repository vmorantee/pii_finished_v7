import type { NextFunction, Request, Response } from 'express';
import { HttpError } from '../utils/httpError.js';

export function errorMiddleware(
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (res.headersSent) {
    return next(error);
  }

  
  try {
    console.error('Error handling request', {
      message: error.message,
      stack: (error.stack ?? '').split('\n').slice(0, 10).join('\n'),
      path: req.path,
      method: req.method,
      body: req.body,
      params: req.params,
      query: req.query,
    });
  } catch (logErr) {
    console.error('Failed to log error details', logErr);
  }

  if (error instanceof HttpError) {
    return res.status(error.status).json({ message: error.message });
  }

  return res.status(500).json({ message: 'Internal server error' });
}
