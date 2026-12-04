import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const rawOriginList = [
  process.env.FRONTEND_URL,
  process.env.CLIENT_ORIGIN,
  process.env.CLIENT_URL,
]
  .filter(Boolean)
  .join(',')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const defaultDevOrigin = 'http://localhost:5173';
const defaultProdOrigin = 'https://roomixa-web.vercel.app';
const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.RENDER);
const clientOrigins =
  rawOriginList.length > 0
    ? Array.from(new Set(rawOriginList))
    : isProd
    ? [defaultProdOrigin]
    : [defaultDevOrigin];

const jwtSecret = process.env.JWT_SECRET || 'roomixa_dev_secret_change_in_production_2026';
if (
  process.env.NODE_ENV === 'production' &&
  (!process.env.JWT_SECRET || jwtSecret === 'roomixa_dev_secret_change_in_production_2026')
) {
  throw new Error('Production startup blocked: a strong JWT_SECRET environment variable is required.');
}

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: clientOrigins[0] || defaultDevOrigin,
  clientOrigins,
  mongodbUri: process.env.MONGODB_URI || '',
  useInMemoryDb: process.env.USE_IN_MEMORY_DB === 'true',
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.EMAIL_FROM || 'ROOMIXA <noreply@roomixa.in>',
  },
  compatibilityWeights: {
    budget: Number(process.env.COMPAT_WEIGHT_BUDGET) || 25,
    location: Number(process.env.COMPAT_WEIGHT_LOCATION) || 25,
    lifestyle: Number(process.env.COMPAT_WEIGHT_LIFESTYLE) || 20,
    professionSchedule: Number(process.env.COMPAT_WEIGHT_PROFESSION) || 15,
    roomPreferences: Number(process.env.COMPAT_WEIGHT_ROOM_PREFS) || 15,
  },
};

export const hasCloudinary = Boolean(
  env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret
);
