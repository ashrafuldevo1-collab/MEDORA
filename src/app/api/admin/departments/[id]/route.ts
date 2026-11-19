import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { ok, fail, originCheck, getAdminSession, clean } from '@/lib/api-utils'
import { serializeDepartment } from '@/lib/serialize'

function toStringArray(v: unknown): string[] {
  if (Array.isArray(v)) return v.map((x) => clean(x, 200)).filter(Boolean)
  if (typeof v === 'string') return v.split('\n').map((x) => x.trim()).filter(Boolean)
  return []
}

export async function PUT(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    if (!originCheck(req)) return fail('Invalid origin', 403)
    const session = await getAdminSession(req)
    const { id } = await ctx.params
    const body = await req.json().catch(() => null)
    const existing = await db.department.findUnique({ where: { id } })
    if (!existing) return fail('Department not found', 404)

    const nameEn = clean(body?.nameEn, 120)
    const nameBn = clean(body?.nameBn, 120)
    const descEn = clean(body?.descEn, 3000)
    const descBn = clean(body?.descBn, 3000)
    const image = clean(body?.image, 500)
    if (!nameEn || !nameBn) return fail('Department name (EN & BN) is required')
    if (!descEn || !descBn) return fail('Description (EN & BN) is required')
    if (!image) return fail('Department image is required')

    const department = await db.department.update({
      where: { id },
      data: {
        nameEn, nameBn,
        taglineEn: clean(body?.taglineEn, 200),
        taglineBn: clean(body?.taglineBn, 200),
        descEn, descBn,
        icon: clean(body?.icon, 40) || 'Stethoscope',
        image,
        servicesEn: JSON.stringify(toStringArray(body?.servicesEn)),
        servicesBn: JSON.stringify(toStringArray(body?.servicesBn)),
        highlightsEn: JSON.stringify(toStringArray(body?.highlightsEn)),
        highlightsBn: JSON.stringify(toStringArray(body?.highlightsBn)),
        order: Number(body?.order) || 99,
        isActive: body?.isActive === false ? false : true,
      },
    })

    await db.activityLog.create({
      data: { actor: session?.email || 'ADMIN', actorEmail: session?.email, action: 'UPDATED', entity: 'DEPARTMENT', entityId: id, details: nameEn },
    })
    return ok(serializeDepartment(department))
  } catch (e) {
    console.error(e)
    return fail('Failed to update department', 500)
  }
}

export async function DELETE(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    if (!originCheck(req)) return fail('Invalid origin', 403)
    const session = await getAdminSession(req)
    const { id } = await ctx.params
    const existing = await db.department.findUnique({ where: { id } })
    if (!existing) return fail('Department not found', 404)

    const doctorCount = await db.doctor.count({ where: { departmentId: id, isActive: true } })
    if (doctorCount > 0) return fail(`Cannot hide: ${doctorCount} active doctor(s) belong to this department. Move them first.`, 409)

    await db.department.update({ where: { id }, data: { isActive: false } })
    await db.activityLog.create({
      data: { actor: session?.email || 'ADMIN', actorEmail: session?.email, action: 'DEACTIVATED', entity: 'DEPARTMENT', entityId: id, details: existing.nameEn },
    })
    return ok({ message: 'Department hidden' })
  } catch (e) {
    console.error(e)
    return fail('Failed to hide department', 500)
  }
}
