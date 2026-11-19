import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { ok, fail, originCheck, getAdminSession, clean, isEmail } from '@/lib/api-utils'
import { serializeDoctor } from '@/lib/serialize'

function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').slice(0, 60) || `dr-${Date.now()}`
}

/** GET /api/admin/doctors — all doctors incl. inactive */
export async function GET() {
  try {
    const doctors = await db.doctor.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        department: { select: { id: true, slug: true, nameEn: true, nameBn: true } },
        schedules: { orderBy: { day: 'asc' } },
      },
    })
    return ok(doctors.map((d) => serializeDoctor(d, true)))
  } catch (e) {
    console.error(e)
    return fail('Failed to load doctors', 500)
  }
}

/** POST /api/admin/doctors — create doctor with schedules */
export async function POST(req: NextRequest) {
  try {
    if (!originCheck(req)) return fail('Invalid origin', 403)
    const session = await getAdminSession(req)
    const body = await req.json().catch(() => null)
    if (!body) return fail('Invalid request body')

    const nameEn = clean(body.nameEn, 120)
    const nameBn = clean(body.nameBn, 120)
    const specialtyEn = clean(body.specialtyEn, 120)
    const specialtyBn = clean(body.specialtyBn, 120)
    const bioEn = clean(body.bioEn, 4000)
    const bioBn = clean(body.bioBn, 4000)
    const photo = clean(body.photo, 500)
    const departmentId = clean(body.departmentId, 64)
    const email = clean(body.email, 120)

    if (!nameEn || !nameBn) return fail('Name (EN & BN) is required')
    if (!specialtyEn || !specialtyBn) return fail('Specialty (EN & BN) is required')
    if (!bioEn || !bioBn) return fail('Biography (EN & BN) is required')
    if (!photo) return fail('Profile photo is required')
    if (!departmentId) return fail('Department is required')
    const department = await db.department.findUnique({ where: { id: departmentId } })
    if (!department) return fail('Invalid department', 404)
    if (email && !isEmail(email)) return fail('Invalid email')

    const slug = slugify(nameEn)
    const dup = await db.doctor.findUnique({ where: { slug }, select: { id: true } })
    if (dup) return fail('A doctor with a similar name already exists (slug conflict). Use a slightly different name.', 409)

    const experienceYears = Math.max(0, Math.min(Number(body.experienceYears) || 0, 70))
    const consultationFee = Math.max(0, Number(body.consultationFee) || 0)
    const languages = Array.isArray(body.languages) ? body.languages.map((l: unknown) => clean(l, 30)).filter(Boolean) : ['English', 'Bangla']
    const qualificationsEn = Array.isArray(body.qualificationsEn) ? body.qualificationsEn.map((l: unknown) => clean(l, 120)).filter(Boolean) : []
    const qualificationsBn = Array.isArray(body.qualificationsBn) ? body.qualificationsBn.map((l: unknown) => clean(l, 120)).filter(Boolean) : []
    const schedules = parseSchedules(body.schedules)

    const doctor = await db.$transaction(async (tx) => {
      const created = await tx.doctor.create({
        data: {
          slug, nameEn, nameBn, specialtyEn, specialtyBn,
          designationEn: clean(body.designationEn, 160) || 'Consultant',
          designationBn: clean(body.designationBn, 160) || 'কনসালট্যান্ট',
          qualificationsEn: JSON.stringify(qualificationsEn),
          qualificationsBn: JSON.stringify(qualificationsBn),
          bioEn, bioBn, photo, departmentId,
          experienceYears, consultationFee,
          languages: JSON.stringify(languages),
          locationEn: clean(body.locationEn, 200) || 'MEDORA Advanced Medical Center, Dhaka',
          locationBn: clean(body.locationBn, 200) || 'মেডোরা অ্যাডভান্সড মেডিকেল সেন্টার, ঢাকা',
          rating: Math.min(5, Math.max(0, Number(body.rating) || 4.8)),
          reviewCount: Math.max(0, Number(body.reviewCount) || 0),
          isFeatured: !!body.isFeatured,
          isActive: body.isActive === false ? false : true,
        },
      })
      for (const s of schedules) {
        await tx.doctorSchedule.create({ data: { doctorId: created.id, day: s.day, slots: JSON.stringify(s.slots), isAvailable: s.slots.length > 0 } })
      }
      return created
    })

    await db.activityLog.create({
      data: { actor: session?.email || 'ADMIN', actorEmail: session?.email, action: 'CREATED', entity: 'DOCTOR', entityId: doctor.id, details: `${doctor.nameEn} (${doctor.slug})` },
    })

    const full = await db.doctor.findUnique({ where: { id: doctor.id }, include: { department: { select: { id: true, slug: true, nameEn: true, nameBn: true } }, schedules: { orderBy: { day: 'asc' } } } })
    return ok(serializeDoctor(full, true), 201)
  } catch (e) {
    console.error(e)
    return fail('Failed to create doctor', 500)
  }
}

export function parseSchedules(input: unknown): { day: number; slots: string[] }[] {
  if (!Array.isArray(input)) return []
  const valid = []
  for (const item of input) {
    if (!item || typeof item !== 'object') continue
    const day = Number((item as any).day)
    if (!Number.isInteger(day) || day < 0 || day > 6) continue
    const slots = Array.isArray((item as any).slots)
      ? (item as any).slots.map((s: unknown) => clean(s, 5)).filter((s: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s))
      : []
    valid.push({ day, slots: [...new Set(slots)].sort() })
  }
  return valid
}
