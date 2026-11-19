import { db } from '@/lib/db'
import { ok, fail } from '@/lib/api-utils'
import { serializePackage } from '@/lib/serialize'

export async function GET() {
  try {
    const packages = await db.healthPackage.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
    })
    return ok(packages.map(serializePackage))
  } catch (e) {
    console.error(e)
    return fail('Failed to load packages', 500)
  }
}
