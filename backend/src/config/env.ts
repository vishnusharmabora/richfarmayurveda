import dotenv from 'dotenv';

dotenv.config();

const isProd = process.env.NODE_ENV === 'production';
const isTest = process.env.NODE_ENV === 'test';

function read(name: string, fallback?: string): string {
  const value = process.env[name];
  if (value !== undefined && value !== '') return value;
  if (fallback !== undefined) return fallback;
  throw new Error(`Missing required environment variable ${name}`);
}

function requiredInProduction(name: string, devFallback: string): string {
  const value = process.env[name];
  if (value !== undefined && value !== '') return value;
  if (isProd) {
    throw new Error(`Missing required environment variable ${name}`);
  }
  return devFallback;
}

export const env = {
  nodeEnv: read('NODE_ENV', 'development'),
  isProd,
  isTest,
  port: Number(read('PORT', '4000')),
  mongodbUri: requiredInProduction('MONGODB_URI', 'mongodb://127.0.0.1:27017/rich-farm-ayurveda'),
  clientOrigin: read('CLIENT_ORIGIN', 'http://localhost:5173'),
  clientOrigins: read('CLIENT_ORIGIN', 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  jwtAccessSecret: requiredInProduction('JWT_ACCESS_SECRET', 'dev-only-access-secret-change-me'),
  jwtRefreshSecret: requiredInProduction('JWT_REFRESH_SECRET', 'dev-only-refresh-secret-change-me'),
  jwtAccessExpires: read('JWT_ACCESS_EXPIRES', '15m'),
  jwtRefreshExpires: read('JWT_REFRESH_EXPIRES', '7d'),
  cookieSecure: read('COOKIE_SECURE', isProd ? 'true' : 'false') === 'true',
  cookieSameSite: read('COOKIE_SAMESITE', 'lax') as 'lax' | 'strict' | 'none',
  seedOnBoot: read('SEED_ON_BOOT', isProd ? 'false' : 'true') === 'true',
  adminEmail: read('ADMIN_EMAIL', 'admin@richfarmayurveda.com'),
  adminPassword: requiredInProduction('ADMIN_PASSWORD', 'Admin@1234'),
  admin2Email: read('ADMIN2_EMAIL', 'admin2@richfarmayurveda.com'),
  admin2Password: read('ADMIN2_PASSWORD', ''),
  razorpayKeyId: read('RAZORPAY_KEY_ID', ''),
  razorpayKeySecret: read('RAZORPAY_KEY_SECRET', ''),
  smtp: {
    host: read('SMTP_HOST', ''),
    port: Number(read('SMTP_PORT', '587')),
    secure: read('SMTP_SECURE', 'false') === 'true',
    user: read('SMTP_USER', ''),
    pass: read('SMTP_PASS', ''),
    from: read('SMTP_FROM', 'Rich Farm Ayurveda <noreply@richfarmayurveda.com>'),
  },
  s3: {
    region: read('AWS_REGION', ''),
    bucket: read('AWS_S3_BUCKET', ''),
    accessKeyId: read('AWS_ACCESS_KEY_ID', ''),
    secretAccessKey: read('AWS_SECRET_ACCESS_KEY', ''),
    endpoint: read('AWS_S3_ENDPOINT', ''),
    publicBaseUrl: read('AWS_S3_PUBLIC_BASE_URL', ''),
    forcePathStyle: read('AWS_S3_FORCE_PATH_STYLE', 'false') === 'true',
  },
  logLevel: read('LOG_LEVEL', isProd ? 'info' : 'debug'),
};

export function assertRuntimeSecrets(): void {
  if (!isProd) return;
  const weak = [env.jwtAccessSecret, env.jwtRefreshSecret].some((secret) => secret.includes('change-me') || secret.length < 32);
  if (weak) {
    throw new Error('JWT secrets must be set to random values of at least 32 characters in production');
  }
  if (env.seedOnBoot) {
    const passwords = [env.adminPassword, env.admin2Password].filter(Boolean);
    if (passwords.some((password) => password === 'Admin@1234' || password.length < 10)) {
      throw new Error('Admin passwords must be at least 10 characters and not the default value in production');
    }
  }
}
