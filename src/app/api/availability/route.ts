import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { ok, fail, isDateString, todayStr } from '@/lib/api-utils'

/**
 * GET /api/availability?doctorId=..&date=YYYY-MM-DD
 * Returns all slots for the doctor on that weekday, booked slots, and available slots.
 */
export async function GET(req: NextRequest) {
  try {
    const doctorId = req.nextUrl.searchParams.get('doctorId') || ''
    const date = req.nextUrl.searchParams.get('date') || ''

    if (!doctorId || !isDateString(date)) return fail('doctorId and date (YYYY-MM-DD) are required')
    if (date < todayStr()) return fail('Date is in the past')

    const target = new Date(date + 'T00:00:00')
    const day = target.getDay()

    const doctor = await db.doctor.findUnique({ where: { id: doctorId } })
    if (!doctor || !doctor.isActive) return fail('Doctor not found', 404)

    const schedule = await db.doctorSchedule.findUnique({ where: { doctorId_day: { doctorId, day } } })
    if (!schedule || !schedule.isAvailable) {
      return ok({ date, day, slots: [], booked: [], available: [], message: 'NO_CLINIC' })
    }
    let slots: string[] = []
    try {
      const parsed = JSON.parse(schedule.slots)
      slots = Array.isArray(parsed) ? parsed : []
    } catch {}

    const taken = await db.appointment.findMany({
      where: {
        doctorId,
        date,
        time: { in: slots },
        status: { notIn: ['CANCELLED', 'REJECTED'] },
      },
      select: { time: true },
    })
    const booked = taken.map((t) => t.time)
    const available = slots.filter((s) => !booked.includes(s))

    return ok({ date, day, slots, booked, available })
  } catch (e) {
    console.error(e)
    return fail('Failed to check availability', 500)
  }
}
