import 'dotenv/config';

export const env = {
  port: Number(process.env.PORT || 3001),
  jwtSecret: process.env.JWT_SECRET || 'dev-sdce-secret',
  frontendOrigin: process.env.FRONTEND_ORIGIN || 'http://localhost:3000',
};
