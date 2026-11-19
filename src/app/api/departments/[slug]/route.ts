import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { ok, fail } from '@/lib/api-utils'
import { serializeDepartment, serializeDoctor } from '@/lib/serialize'

export async function GET(_req: NextRequest, ctx: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await ctx.params
    const department = await db.department.findUnique({
      where: { slug },
      include: { _count: { select: { doctors: { where: { isActive: true } } } } },
    })
    if (!department) return fail('Department not found', 404)
    const doctors = await db.doctor.findMany({
      where: { departmentId: department.id, isActive: true },
      orderBy: [{ isFeatured: 'desc' }, { rating: 'desc' }],
      include: { department: { select: { id: true, slug: true, nameEn: true, nameBn: true } } },
    })
    return ok({
      department: serializeDepartment(department, (department as any)._count?.doctors ?? 0),
      doctors: doctors.map((d) => serializeDoctor(d)),
    })
  } catch (e) {
    console.error(e)
    return fail('Failed to load department', 500)
  }
}
