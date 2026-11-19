import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { ok, fail, originCheck, getIp, clean } from '@/lib/api-utils'
import { rateLimit } from '@/lib/rate-limit'

/**
 * POST /api/appointments/cancel — patient cancellation request { reference, phone, reason }
 * Sets status CANCEL_REQUESTED; an administrator finalizes it.
 */
export async function POST(req: NextRequest) {
  try {
    if (!originCheck(req)) return fail('Invalid origin', 403)
    const ip = getIp(req)
    const rl = rateLimit(`cancel:${ip}`, 10, 10 * 60 * 1000)
    if (!rl.allowed) return fail(`Too many attempts. Try again in ${rl.retryAfterSec}s.`, 429)

    const body = await req.json().catch(() => null)
    const reference = clean(body?.reference, 40).toUpperCase()
    const phone = clean(body?.phone, 20)
    const reason = clean(body?.reason, 300)
    if (!reference || !phone) return fail('Reference number and phone are required')

    const appointment = await db.appointment.findFirst({ where: { reference, phone } })
    if (!appointment) return fail('No appointment found matching this reference and phone number.', 404)

    const finalStates = ['CANCELLED', 'COMPLETED', 'REJECTED']
    if (finalStates.includes(appointment.status)) return fail(`This appointment is already ${appointment.status.toLowerCase()}.`)
    if (appointment.status === 'CANCEL_REQUESTED') return ok({ message: 'A cancellation request is already pending review.' })

    await db.$transaction(async (tx) => {
      await tx.appointment.update({
        where: { id: appointment.id },
        data: { status: 'CANCEL_REQUESTED', cancelReason: reason || null },
      })
      await tx.appointmentStatusHistory.create({
        data: { appointmentId: appointment.id, status: 'CANCEL_REQUESTED', actor: 'PATIENT', note: reason || 'Cancellation requested by patient' },
      })
      await tx.notification.create({
        data: {
          appointmentId: appointment.id,
          audience: 'ADMIN',
          titleEn: 'Cancellation request',
          titleBn: 'বাতিলের অনুরোধ',
          bodyEn: `Patient requested cancellation of ${reference}.`,
          bodyBn: `${reference} বাতিল করার অনুরোধ করেছেন রোগী।`,
          type: 'WARNING',
        },
      })
      await tx.activityLog.create({
        data: { actor: 'PATIENT', action: 'CANCEL_REQUESTED', entity: 'APPOINTMENT', entityId: appointment.id, details: reference },
      })
    })

    return ok({ message: 'Cancellation request submitted. Our staff will review it shortly.' })
  } catch (e) {
    console.error(e)
    return fail('Failed to submit cancellation request', 500)
  }
}
