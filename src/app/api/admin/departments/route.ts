import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { ok, fail, originCheck, getAdminSession, clean } from '@/lib/api-utils'
import { serializeDepartment } from '@/lib/serialize'

function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').slice(0, 60) || `dept-${Date.now()}`
}

function toStringArray(v: unknown): string[] {
  if (Array.isArray(v)) return v.map((x) => clean(x, 200)).filter(Boolean)
  if (typeof v === 'string') return v.split('\n').map((x) => x.trim()).filter(Boolean)
  return []
}

export async function GET() {
  try {
    const departments = await db.department.findMany({ orderBy: { order: 'asc' } })
    return ok(departments.map((d) => serializeDepartment(d)))
  } catch (e) {
    console.error(e)
    return fail('Failed to load departments', 500)
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!originCheck(req)) return fail('Invalid origin', 403)
    const session = await getAdminSession(req)
    const body = await req.json().catch(() => null)
    const nameEn = clean(body?.nameEn, 120)
    const nameBn = clean(body?.nameBn, 120)
    const descEn = clean(body?.descEn, 3000)
    const descBn = clean(body?.descBn, 3000)
    const image = clean(body?.image, 500)
    if (!nameEn || !nameBn) return fail('Department name (EN & BN) is required')
    if (!descEn || !descBn) return fail('Description (EN & BN) is required')
    if (!image) return fail('Department image is required')

    const slug = slugify(nameEn)
    const dup = await db.department.findUnique({ where: { slug }, select: { id: true } })
    if (dup) return fail('Slug already exists. Use a slightly different name.', 409)

    const department = await db.department.create({
      data: {
        slug, nameEn, nameBn,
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
      data: { actor: session?.email || 'ADMIN', actorEmail: session?.email, action: 'CREATED', entity: 'DEPARTMENT', entityId: department.id, details: nameEn },
    })
    return ok(serializeDepartment(department), 201)
  } catch (e) {
    console.error(e)
    return fail('Failed to create department', 500)
  }
}
