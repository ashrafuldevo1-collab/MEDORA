import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { ok, fail, originCheck, getIp, clean, isDateString, isTimeString, todayStr } from '@/lib/api-utils'
import { rateLimit } from '@/lib/rate-limit'

/**
 * POST /api/appointments/reschedule — patient reschedule request { reference, phone, newDate, newTime }
 * Sets status RESCHEDULE_REQUESTED with the requested slot; an administrator finalizes it.
 */
export async function POST(req: NextRequest) {
  try {
    if (!originCheck(req)) return fail('Invalid origin', 403)
    const ip = getIp(req)
    const rl = rateLimit(`reschedule:${ip}`, 10, 10 * 60 * 1000)
    if (!rl.allowed) return fail(`Too many attempts. Try again in ${rl.retryAfterSec}s.`, 429)

    const body = await req.json().catch(() => null)
    const reference = clean(body?.reference, 40).toUpperCase()
    const phone = clean(body?.phone, 20)
    const newDate = clean(body?.newDate, 10)
    const newTime = clean(body?.newTime, 5)
    if (!reference || !phone) return fail('Reference number and phone are required')
    if (!isDateString(newDate)) return fail('Please select a valid new date')
    if (!isTimeString(newTime)) return fail('Please select a valid new time')
    if (newDate < todayStr()) return fail('New date cannot be in the past')

    const appointment = await db.appointment.findFirst({ where: { reference, phone } })
    if (!appointment) return fail('No appointment found matching this reference and phone number.', 404)

    const finalStates = ['CANCELLED', 'COMPLETED', 'REJECTED']
    if (finalStates.includes(appointment.status)) return fail(`This appointment is already ${appointment.status.toLowerCase()}.`)

    // requested slot must exist in the doctor's schedule
    const weekday = new Date(newDate + 'T00:00:00').getDay()
    const schedule = await db.doctorSchedule.findUnique({ where: { doctorId_day: { doctorId: appointment.doctorId, day: weekday } } })
    let slots: string[] = []
    if (schedule && schedule.isAvailable) {
      try {
        const parsed = JSON.parse(schedule.slots)
        slots = Array.isArray(parsed) ? parsed : []
      } catch {}
    }
    if (!slots.includes(newTime)) return fail('The doctor does not offer this time on the selected day.', 409)

    // requested slot must be free
    const conflict = await db.appointment.findFirst({
      where: { doctorId: appointment.doctorId, date: newDate, time: newTime, status: { notIn: ['CANCELLED', 'REJECTED'] }, id: { not: appointment.id } },
      select: { id: true },
    })
    if (conflict) return fail('That slot is already booked. Please choose another.', 409)

    await db.$transaction(async (tx) => {
      await tx.appointment.update({
        where: { id: appointment.id },
        data: { status: 'RESCHEDULE_REQUESTED', rescheduleDate: newDate, rescheduleTime: newTime },
      })
      await tx.appointmentStatusHistory.create({
        data: { appointmentId: appointment.id, status: 'RESCHEDULE_REQUESTED', actor: 'PATIENT', note: `Requested ${newDate} ${newTime}` },
      })
      await tx.notification.create({
        data: {
          appointmentId: appointment.id,
          audience: 'ADMIN',
          titleEn: 'Reschedule request',
          titleBn: 'সময় পরিবর্তনের অনুরোধ',
          bodyEn: `Patient requested to move ${reference} to ${newDate} ${newTime}.`,
          bodyBn: `${reference} ${newDate} ${newTime} এ স্থানান্তরের অনুরোধ করেছেন রোগী।`,
          type: 'WARNING',
        },
      })
      await tx.activityLog.create({
        data: { actor: 'PATIENT', action: 'RESCHEDULE_REQUESTED', entity: 'APPOINTMENT', entityId: appointment.id, details: `${reference} -> ${newDate} ${newTime}` },
      })
    })

    return ok({ message: 'Reschedule request submitted. Our staff will confirm shortly.' })
  } catch (e) {
    console.error(e)
    return fail('Failed to submit reschedule request', 500)
  }
}
