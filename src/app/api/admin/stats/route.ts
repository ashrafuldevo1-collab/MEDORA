import { db } from '@/lib/db'
import { ok, fail, todayStr } from '@/lib/api-utils'
import { serializeActivityLog, serializeAppointment } from '@/lib/serialize'

export async function GET() {
  try {
    const today = todayStr()

    const [totalDoctors, totalDepartments, totalPatients, totalAppointments, statusCounts, todayAppointments, weeklyRaw, recentActivityRaw, recentAppointmentsRaw] =
      await Promise.all([
        db.doctor.count({ where: { isActive: true } }),
        db.department.count({ where: { isActive: true } }),
        db.patient.count(),
        db.appointment.count(),
        db.appointment.groupBy({ by: ['status'], _count: { _all: true } }),
        db.appointment.count({ where: { date: today } }),
        db.appointment.groupBy({ by: ['date'], _count: { _all: true }, where: { date: { gte: last7Start() } }, orderBy: { date: 'asc' } }),
        db.activityLog.findMany({ orderBy: { createdAt: 'desc' }, take: 12 }),
        db.appointment.findMany({
          orderBy: { createdAt: 'desc' },
          take: 8,
          include: {
            doctor: { select: { nameEn: true, photo: true, specialtyEn: true, consultationFee: true } },
            department: { select: { nameEn: true } },
            statusHistory: { orderBy: { createdAt: 'asc' } },
          },
        }),
      ])

    const byStatus = Object.fromEntries(statusCounts.map((s) => [s.status, s._count._all]))

    return ok({
      totalDoctors,
      totalDepartments,
      totalPatients,
      totalAppointments,
      todayAppointments,
      pending: byStatus['PENDING'] || 0,
      confirmed: byStatus['CONFIRMED'] || 0,
      cancelled: byStatus['CANCELLED'] || 0,
      completed: byStatus['COMPLETED'] || 0,
      rejected: byStatus['REJECTED'] || 0,
      requests: (byStatus['CANCEL_REQUESTED'] || 0) + (byStatus['RESCHEDULE_REQUESTED'] || 0),
      weekly: fill7Days(weeklyRaw.map((w) => ({ date: w.date, count: w._count._all }))),
      recentActivity: recentActivityRaw.map(serializeActivityLog),
      recentAppointments: recentAppointmentsRaw.map((a) => serializeAppointment(a, true)),
    })
  } catch (e) {
    console.error(e)
    return fail('Failed to load stats', 500)
  }
}

function last7Start(): string {
  const d = new Date()
  d.setDate(d.getDate() - 6)
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function fill7Days(rows: { date: string; count: number }[]): { date: string; count: number }[] {
  const out: { date: string; count: number }[] = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    out.push({ date: key, count: rows.find((r) => r.date === key)?.count || 0 })
  }
  return out
}
