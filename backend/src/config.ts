import 'dotenv/config';

// Tutte le impostazioni in un posto solo, lette dal file .env
export const config = {
  port: Number(process.env.PORT ?? 3000),
  mongoUri: process.env.MONGO_URI ?? 'mongodb://localhost:27017/template-esame',
  jwtSecret: process.env.JWT_SECRET ?? 'dev_secret_da_cambiare',
  jwtExpiresIn: (process.env.JWT_EXPIRES_IN ?? '7d') as any,
};
