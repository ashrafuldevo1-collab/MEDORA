import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { ok, fail, originCheck, getAdminSession, clean, isEmail } from '@/lib/api-utils'
import { serializeDoctor } from '@/lib/serialize'
import { parseSchedules } from '../route'

/** PUT /api/admin/doctors/[id] — full update incl. schedules */
export async function PUT(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    if (!originCheck(req)) return fail('Invalid origin', 403)
    const session = await getAdminSession(req)
    const { id } = await ctx.params
    const body = await req.json().catch(() => null)
    if (!body) return fail('Invalid request body')

    const existing = await db.doctor.findUnique({ where: { id } })
    if (!existing) return fail('Doctor not found', 404)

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
    const department = await db.department.findUnique({ where: { id: departmentId } })
    if (!department) return fail('Invalid department', 404)
    if (email && !isEmail(email)) return fail('Invalid email')

    const experienceYears = Math.max(0, Math.min(Number(body.experienceYears) || 0, 70))
    const consultationFee = Math.max(0, Number(body.consultationFee) || 0)
    const languages = Array.isArray(body.languages) ? body.languages.map((l: unknown) => clean(l, 30)).filter(Boolean) : ['English', 'Bangla']
    const qualificationsEn = Array.isArray(body.qualificationsEn) ? body.qualificationsEn.map((l: unknown) => clean(l, 120)).filter(Boolean) : []
    const qualificationsBn = Array.isArray(body.qualificationsBn) ? body.qualificationsBn.map((l: unknown) => clean(l, 120)).filter(Boolean) : []
    const schedules = parseSchedules(body.schedules)

    await db.$transaction(async (tx) => {
      await tx.doctor.update({
        where: { id },
        data: {
          nameEn, nameBn, specialtyEn, specialtyBn,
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
      await tx.doctorSchedule.deleteMany({ where: { doctorId: id } })
      for (const s of schedules) {
        await tx.doctorSchedule.create({ data: { doctorId: id, day: s.day, slots: JSON.stringify(s.slots), isAvailable: s.slots.length > 0 } })
      }
    })

    await db.activityLog.create({
      data: { actor: session?.email || 'ADMIN', actorEmail: session?.email, action: 'UPDATED', entity: 'DOCTOR', entityId: id, details: `${nameEn}` },
    })

    const full = await db.doctor.findUnique({ where: { id }, include: { department: { select: { id: true, slug: true, nameEn: true, nameBn: true } }, schedules: { orderBy: { day: 'asc' } } } })
    return ok(serializeDoctor(full, true))
  } catch (e) {
    console.error(e)
    return fail('Failed to update doctor', 500)
  }
}

/** DELETE /api/admin/doctors/[id] — soft delete (deactivate) */
export async function DELETE(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    if (!originCheck(req)) return fail('Invalid origin', 403)
    const session = await getAdminSession(req)
    const { id } = await ctx.params
    const existing = await db.doctor.findUnique({ where: { id } })
    if (!existing) return fail('Doctor not found', 404)

    const activeCount = await db.appointment.count({ where: { doctorId: id, status: { in: ['PENDING', 'CONFIRMED'] } } })
    if (activeCount > 0) return fail(`Cannot deactivate: ${activeCount} active appointment(s) exist for this doctor. Cancel or complete them first.`, 409)

    await db.doctor.update({ where: { id }, data: { isActive: false, isFeatured: false } })
    await db.activityLog.create({
      data: { actor: session?.email || 'ADMIN', actorEmail: session?.email, action: 'DEACTIVATED', entity: 'DOCTOR', entityId: id, details: existing.nameEn },
    })
    return ok({ message: 'Doctor deactivated' })
  } catch (e) {
    console.error(e)
    return fail('Failed to deactivate doctor', 500)
  }
}
