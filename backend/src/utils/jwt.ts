import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import type { AuthUser } from '../types/auth.js';

export function signToken(user: AuthUser) {
  return jwt.sign(
    { sub: user.id, role: user.role, email: user.email },
    env.jwtSecret,
    { expiresIn: '8h' },
  );
}

export function verifyToken(token: string) {
  return jwt.verify(token, env.jwtSecret) as { sub: string; role: string; email: string };
}
