import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { ok, fail } from '@/lib/api-utils'
import { serializeDepartment } from '@/lib/serialize'

export async function GET(req: NextRequest) {
  try {
    const includeInactive = req.nextUrl.searchParams.get('all') === '1'
    const departments = await db.department.findMany({
      where: includeInactive ? {} : { isActive: true },
      orderBy: { order: 'asc' },
      include: { _count: { select: { doctors: { where: { isActive: true } } } } },
    })
    return ok(departments.map((d) => serializeDepartment(d, (d as any)._count?.doctors ?? 0)))
  } catch (e) {
    console.error(e)
    return fail('Failed to load departments', 500)
  }
}
