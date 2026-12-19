import dotenv from 'dotenv';

dotenv.config();

const parseIntEnv = (value: string | undefined, fallback: number): number => {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
};

const parseDomains = (value: string | undefined): string[] =>
  (value ?? 'mhs.mdp.ac.id')
    .split(',')
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean);

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: parseIntEnv(process.env.PORT, 5000),
  mongodbUri: process.env.MONGODB_URI ?? '',
  jwtSecret: process.env.JWT_SECRET ?? '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  clientUrl: process.env.CLIENT_URL ?? 'http://localhost:5173',
  smtpHost: process.env.SMTP_HOST ?? '',
  smtpPort: parseIntEnv(process.env.SMTP_PORT, 587),
  smtpUser: process.env.SMTP_USER ?? '',
  smtpPass: process.env.SMTP_PASS ?? '',
  mailFrom: process.env.MAIL_FROM ?? '',
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME ?? '',
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY ?? '',
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET ?? '',
  geminiApiKey: process.env.GEMINI_API_KEY ?? '',
  githubToken: process.env.GITHUB_TOKEN ?? '',
  internalEmailDomains: parseDomains(process.env.INTERNAL_EMAIL_DOMAINS),
  npmLookupUrl: process.env.NPM_LOOKUP_URL ?? '',
} as const;

