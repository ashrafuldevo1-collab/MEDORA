import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { ok, fail } from '@/lib/api-utils'
import { serializeDoctor } from '@/lib/serialize'

export async function GET(_req: NextRequest, ctx: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await ctx.params
    const doctor = await db.doctor.findUnique({
      where: { slug },
      include: {
        department: { select: { id: true, slug: true, nameEn: true, nameBn: true } },
        schedules: { where: { isAvailable: true }, orderBy: { day: 'asc' } },
      },
    })
    if (!doctor || !doctor.isActive) return fail('Doctor not found', 404)
    return ok(serializeDoctor(doctor, true))
  } catch (e) {
    console.error(e)
    return fail('Failed to load doctor', 500)
  }
}
