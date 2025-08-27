// Centralized env access with minimal validation
export const env = {
  CLERK_PUBLISHABLE_KEY: process.env.CLERK_PUBLISHABLE_KEY || '',
  CLERK_SECRET_KEY: process.env.CLERK_SECRET_KEY || '',
  CLERK_JWT_TEMPLATE: process.env.CLERK_JWT_TEMPLATE || 'api',
  POSTGRES_URL: process.env.POSTGRES_URL || '',
  POSTGRES_URL_NON_POOLING: process.env.POSTGRES_URL_NON_POOLING || '',
  BLOB_READ_WRITE_TOKEN: process.env.BLOB_READ_WRITE_TOKEN || '',
  SENDGRID_API_KEY: process.env.SENDGRID_API_KEY || '',
  EMAIL_FROM: process.env.EMAIL_FROM || 'Naturopathy Care <noreply@example.com>',
  APP_BASE_URL: process.env.APP_BASE_URL || 'http://localhost:3000',
};

export function requireEnv(key: keyof typeof env) {
  const value = env[key];
  if (!value) throw new Error(`Missing environment variable: ${key}`);
  return value;
}

