import { db } from '@/lib/db'
import { ok, fail } from '@/lib/api-utils'
import { serializeService } from '@/lib/serialize'

export async function GET() {
  try {
    const services = await db.healthcareService.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
    })
    return ok(services.map(serializeService))
  } catch (e) {
    console.error(e)
    return fail('Failed to load services', 500)
  }
}
