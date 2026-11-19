import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { ok, fail, getPatientSession, todayStr } from '@/lib/api-utils'
import { serializeAppointment, serializeNotification } from '@/lib/serialize'

/** GET /api/patient/me — session-scoped portal data (appointments + notifications). */
export async function GET(req: NextRequest) {
  try {
    const session = await getPatientSession(req)
    if (!session) return fail('Not signed in', 401)

    const patient = await db.patient.findUnique({ where: { id: session.sub } })
    if (!patient) return fail('Patient not found', 404)

    const appointments = await db.appointment.findMany({
      where: { phone: patient.phone },
      orderBy: [{ date: 'desc' }, { time: 'desc' }],
      include: {
        doctor: { select: { nameEn: true, photo: true, specialtyEn: true, consultationFee: true } },
        department: { select: { nameEn: true } },
        statusHistory: { orderBy: { createdAt: 'asc' } },
      },
      take: 100,
    })

    const notifications = await db.notification.findMany({
      where: { audience: 'PATIENT', phone: patient.phone },
      orderBy: { createdAt: 'desc' },
      take: 50,
    })

    return ok({
      patient: { id: patient.id, name: patient.name, phone: patient.phone, email: patient.email, createdAt: patient.createdAt },
      appointments: appointments.map((a) => serializeAppointment(a, true)),
      notifications: notifications.map(serializeNotification),
      today: todayStr(),
    })
  } catch (e) {
    console.error(e)
    return fail('Failed to load portal data', 500)
  }
}
