import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { ok, fail } from '@/lib/api-utils'
import { serializeDoctor } from '@/lib/serialize'

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams
    const q = (sp.get('q') || '').trim().toLowerCase()
    const department = sp.get('department') || undefined // slug
    const departmentId = sp.get('departmentId') || undefined
    const featured = sp.get('featured') === '1'

    const where: any = { isActive: true }
    if (featured) where.isFeatured = true
    if (departmentId) where.departmentId = departmentId
    if (department) where.department = { slug: department }

    const doctors = await db.doctor.findMany({
      where,
      orderBy: [{ isFeatured: 'desc' }, { rating: 'desc' }],
      include: {
        department: { select: { id: true, slug: true, nameEn: true, nameBn: true } },
        schedules: { where: { isAvailable: true } },
      },
    })

    let list = doctors.map((d) => serializeDoctor(d, true))
    if (q) {
      list = list.filter((d) =>
        [d.nameEn, d.nameBn, d.specialtyEn, d.specialtyBn, d.designationEn, d.department?.nameEn, d.department?.nameBn]
          .join(' ')
          .toLowerCase()
          .includes(q)
      )
    }

    return ok(list)
  } catch (e) {
    console.error(e)
    return fail('Failed to load doctors', 500)
  }
}
