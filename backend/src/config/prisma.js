import { PrismaClient } from '@prisma/client';

// A single PrismaClient per process.
//
// Two reasons this is cached on globalThis rather than created at import time:
// nodemon reloads the module on every save during development, and Vercel
// reuses a warm serverless container across invocations. Without the cache,
// both situations open a new connection pool each time and eventually exhaust
// Postgres connection limits.
const globalForPrisma = globalThis;

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'production' ? ['error'] : ['error', 'warn'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export default prisma;
