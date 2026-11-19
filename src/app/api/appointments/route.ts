import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { ok, fail, originCheck, getIp, clean, isDateString, isTimeString, isPhone, isEmail, todayStr, generateReference } from '@/lib/api-utils'
import { rateLimit } from '@/lib/rate-limit'
import { serializeAppointment } from '@/lib/serialize'

/**
 * POST /api/appointments — public booking (no registration required).
 * Workflow: validate -> transaction { conflict check, create, history, notification } -> reference.
 */
export async function POST(req: NextRequest) {
  try {
    if (!originCheck(req)) return fail('Invalid origin', 403)

    const ip = getIp(req)
    const rl = rateLimit(`booking:${ip}`, 10, 10 * 60 * 1000)
    if (!rl.allowed) return fail(`Too many booking attempts. Try again in ${rl.retryAfterSec}s.`, 429)

    const body = await req.json().catch(() => null)
    if (!body || typeof body !== 'object') return fail('Invalid request body')

    const doctorId = clean(body.doctorId, 64)
    const departmentId = clean(body.departmentId, 64)
    const patientName = clean(body.patientName, 120)
    const phone = clean(body.phone, 20)
    const email = clean(body.email, 120)
    const date = clean(body.date, 10)
    const time = clean(body.time, 5)
    const type = ['IN_PERSON', 'VIDEO', 'FOLLOW_UP'].includes(body.type) ? body.type : 'IN_PERSON'
    const message = clean(body.message, 500)
    const age = body.age ? Number(body.age) : null
    const gender = ['MALE', 'FEMALE', 'OTHER'].includes(body.gender) ? body.gender : null

    if (!doctorId) return fail('Please select a doctor')
    if (!patientName || patientName.length < 3) return fail('Please provide the patient full name')
    if (!isPhone(phone)) return fail('Please provide a valid phone number')
    if (email && !isEmail(email)) return fail('Please provide a valid email address')
    if (!isDateString(date)) return fail('Please select a valid date')
    if (!isTimeString(time)) return fail('Please select a valid time slot')
    if (date < todayStr()) return fail('Cannot book an appointment in the past')
    if (age !== null && (isNaN(age) || age < 0 || age > 120)) return fail('Invalid age')

    const doctor = await db.doctor.findUnique({ where: { id: doctorId }, include: { department: true } })
    if (!doctor || !doctor.isActive) return fail('Selected doctor is not available', 404)
    if (departmentId && doctor.departmentId !== departmentId) return fail('Doctor does not belong to the selected department')

    const weekday = new Date(date + 'T00:00:00').getDay()
    const schedule = await db.doctorSchedule.findUnique({ where: { doctorId_day: { doctorId, day: weekday } } })
    let slots: string[] = []
    if (schedule && schedule.isAvailable) {
      try {
        const parsed = JSON.parse(schedule.slots)
        slots = Array.isArray(parsed) ? parsed : []
      } catch {}
    }
    if (!slots.includes(time)) return fail('The selected doctor does not offer this time slot. Please choose another slot.', 409)

    const result = await db.$transaction(async (tx) => {
      const conflict = await tx.appointment.findFirst({
        where: { doctorId, date, time, status: { notIn: ['CANCELLED', 'REJECTED'] } },
        select: { id: true },
      })
      if (conflict) throw new Error('SLOT_TAKEN')

      // find-or-create patient profile by phone (minimal data only)
      const patient = await tx.patient.upsert({
        where: { phone },
        update: { email: email || undefined, name: patientName },
        create: { phone, name: patientName, email: email || null },
      })

      let reference = generateReference(date)
      const dup = await tx.appointment.findUnique({ where: { reference }, select: { id: true } })
      if (dup) reference = generateReference(date)

      const appointment = await tx.appointment.create({
        data: {
          reference,
          patientName,
          phone,
          email: email || null,
          age,
          gender,
          doctorId,
          departmentId: doctor.departmentId,
          date,
          time,
          type,
          message: message || null,
          status: 'PENDING',
          patientId: patient.id,
        },
      })

      await tx.appointmentStatusHistory.create({
        data: { appointmentId: appointment.id, status: 'PENDING', actor: 'PATIENT', note: 'Booking submitted online' },
      })

      await tx.notification.create({
        data: {
          appointmentId: appointment.id,
          audience: 'ADMIN',
          titleEn: 'New appointment booking',
          titleBn: 'নতুন অ্যাপয়েন্টমেন্ট বুকিং',
          bodyEn: `${patientName} booked ${doctor.nameEn} (${doctor.department.nameEn}) on ${date} at ${time}. Ref: ${reference}`,
          bodyBn: `${patientName} ডাক্তার ${doctor.nameEn} (${doctor.department.nameBn}) এর জন্য ${date} তারিখ ${time} সময়ে বুকিং করেছেন। রেফ: ${reference}`,
          type: 'INFO',
        },
      })

      await tx.activityLog.create({
        data: { actor: 'PATIENT', action: 'CREATED', entity: 'APPOINTMENT', entityId: appointment.id, details: `${reference} | ${patientName} -> ${doctor.nameEn} ${date} ${time}` },
      })

      return appointment
    })

    const full = await db.appointment.findUnique({
      where: { id: result.id },
      include: {
        doctor: { select: { nameEn: true, photo: true, specialtyEn: true, consultationFee: true } },
        department: { select: { nameEn: true } },
        statusHistory: true,
      },
    })

    return ok(
      {
        appointment: full ? serializeAppointment(full, true) : null,
        message: 'Appointment booked successfully. Save your reference number.',
      },
      201
    )
  } catch (e: any) {
    if (e?.message === 'SLOT_TAKEN') return fail('This slot has just been booked by another patient. Please choose a different time.', 409)
    console.error(e)
    return fail('Booking failed. Please try again.', 500)
  }
}
