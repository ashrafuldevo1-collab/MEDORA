import { PrismaClient } from '@prisma/client'
import path from 'path'

/**
 * Resolve the SQLite database URL so it works everywhere:
 * - absolute `file:` paths pass through untouched (self-host / prod override)
 * - relative paths (e.g. `file:../db/custom.db`, schema-relative for the Prisma
 *   CLI) are re-anchored to the project root at runtime — correct both locally
 *   and on Vercel serverless, where cwd is the deployed project root.
 */
function databaseUrl(): string {
  const raw = process.env.DATABASE_URL || 'file:../db/custom.db'
  if (!raw.startsWith('file:')) return raw // postgresql:// etc.
  let p = raw.slice(5)
  if (path.isAbsolute(p)) return raw
  while (p.startsWith('../')) p = p.slice(3)
  return `file:${path.join(process.cwd(), p)}`
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: { db: { url: databaseUrl() } },
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db
