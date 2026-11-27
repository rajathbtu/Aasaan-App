import { PrismaPg } from '@prisma/adapter-pg';
import { Prisma, PrismaClient } from '../../generated/prisma/client';

export { Prisma };

const { DATABASE_URL, NODE_ENV } = process.env;
if (!DATABASE_URL) {
  throw new Error('[Prisma] DATABASE_URL is not set');
}

// Preserve strict certificate and hostname verification for PostgreSQL connections.
const ensureSSL = (url: string) => {
  // If URL already has sslmode parameter, leave as is
  if (/sslmode=/.test(url)) return url;
  const hasQuery = url.includes('?');
  return `${url}${hasQuery ? '&' : '?'}sslmode=verify-full`;
};

const adapter = new PrismaPg({
  connectionString: ensureSSL(DATABASE_URL),
  connectionTimeoutMillis: 5_000,
  idleTimeoutMillis: 300_000,
});

const prisma = new PrismaClient({
  adapter,
  log: NODE_ENV === 'production' ? [] : ['error', 'warn'],
  omit: {
    user: {
      aadhaarKycData: true,
      aadhaarLast4: true,
    },
  },
});

export default prisma;
