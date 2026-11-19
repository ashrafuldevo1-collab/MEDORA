import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { ok, fail } from '@/lib/api-utils'
import { serializeAppointment } from '@/lib/serialize'

/** GET /api/admin/appointments?status=&q=&date= */
export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams
    const status = sp.get('status') || ''
    const q = (sp.get('q') || '').trim()
    const date = sp.get('date') || ''

    const where: any = {}
    if (status && status !== 'ALL') where.status = status
    if (date) where.date = date
    if (q) {
      where.OR = [
        { reference: { contains: q } },
        { phone: { contains: q } },
        { patientName: { contains: q } },
      ]
    }

    const appointments = await db.appointment.findMany({
      where,
      orderBy: [{ date: 'desc' }, { time: 'desc' }, { createdAt: 'desc' }],
      take: 300,
      include: {
        doctor: { select: { nameEn: true, photo: true, specialtyEn: true, consultationFee: true } },
        department: { select: { nameEn: true } },
        statusHistory: { orderBy: { createdAt: 'asc' } },
      },
    })
    return ok(appointments.map((a) => serializeAppointment(a, true)))
  } catch (e) {
    console.error(e)
    return fail('Failed to load appointments', 500)
  }
}
