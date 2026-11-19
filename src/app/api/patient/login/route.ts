import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ok, fail, originCheck, getIp, clean } from '@/lib/api-utils'
import { rateLimit } from '@/lib/rate-limit'
import { signToken, PATIENT_COOKIE, cookieOptions, PatientSession } from '@/lib/auth'

/**
 * POST /api/patient/login — { phone, reference }
 * Verifies that a booking exists for this phone + reference pairing,
 * then issues an httpOnly patient session cookie (no passwords collected).
 */
export async function POST(req: NextRequest) {
  try {
    if (!originCheck(req)) return fail('Invalid origin', 403)
    const ip = getIp(req)
    const rl = rateLimit(`patient-login:${ip}`, 8, 5 * 60 * 1000)
    if (!rl.allowed) return fail(`Too many attempts. Try again in ${rl.retryAfterSec}s.`, 429)

    const body = await req.json().catch(() => null)
    const phone = clean(body?.phone, 20)
    const reference = clean(body?.reference, 40).toUpperCase()
    if (!phone || !reference) return fail('Phone number and appointment reference are required')

    const appointment = await db.appointment.findFirst({
      where: { phone, reference },
      select: { id: true, patientName: true },
    })
    if (!appointment) return fail('No booking found for this phone number and reference pair.', 404)

    const patient = await db.patient.upsert({
      where: { phone },
      update: { lastLoginAt: new Date() },
      create: { phone, name: appointment.patientName, lastLoginAt: new Date() },
    })

    const token = await signToken({ sub: patient.id, phone: patient.phone, name: patient.name } as PatientSession, '7d')
    const res = NextResponse.json({ success: true, data: { patient: { id: patient.id, name: patient.name, phone: patient.phone } } })
    res.cookies.set(PATIENT_COOKIE, token, cookieOptions(7 * 24 * 60 * 60))
    return res
  } catch (e) {
    console.error(e)
    return fail('Login failed', 500)
  }
}
