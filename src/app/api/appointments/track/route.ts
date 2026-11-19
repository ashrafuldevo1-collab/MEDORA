import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { ok, fail, originCheck, getIp, clean } from '@/lib/api-utils'
import { rateLimit } from '@/lib/rate-limit'
import { serializeAppointment } from '@/lib/serialize'

/**
 * POST /api/appointments/track — { reference, phone }
 * Reference + phone pairing must match. Returns appointment with status history.
 */
export async function POST(req: NextRequest) {
  try {
    if (!originCheck(req)) return fail('Invalid origin', 403)
    const ip = getIp(req)
    const rl = rateLimit(`track:${ip}`, 20, 60 * 1000)
    if (!rl.allowed) return fail(`Too many attempts. Try again in ${rl.retryAfterSec}s.`, 429)

    const body = await req.json().catch(() => null)
    const reference = clean(body?.reference, 40).toUpperCase()
    const phone = clean(body?.phone, 20)
    if (!reference || !phone) return fail('Reference number and phone are required')

    const appointment = await db.appointment.findFirst({
      where: { reference, phone },
      include: {
        doctor: { select: { nameEn: true, photo: true, specialtyEn: true, consultationFee: true } },
        department: { select: { nameEn: true } },
        statusHistory: { orderBy: { createdAt: 'asc' } },
      },
    })
    if (!appointment) return fail('No appointment found matching this reference and phone number.', 404)

    return ok({ appointment: serializeAppointment(appointment, true) })
  } catch (e) {
    console.error(e)
    return fail('Failed to track appointment', 500)
  }
}
