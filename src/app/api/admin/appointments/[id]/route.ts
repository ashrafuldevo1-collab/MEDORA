import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { ok, fail, originCheck, getAdminSession, clean, isDateString, isTimeString } from '@/lib/api-utils'
import { serializeAppointment } from '@/lib/serialize'

/**
 * PATCH /api/admin/appointments/[id] — manage a single appointment.
 * Body: { action: 'confirm'|'reject'|'cancel'|'complete'|'reschedule'|'apply_reschedule'|'reject_reschedule'|'approve_cancel'|'reject_cancel', note?, date?, time? }
 */
export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    if (!originCheck(req)) return fail('Invalid origin', 403)
    const session = await getAdminSession(req)
    const { id } = await ctx.params

    const body = await req.json().catch(() => null)
    const action = clean(body?.action, 40)
    const note = clean(body?.note, 300)
    const appointment = await db.appointment.findUnique({
      where: { id },
      include: { doctor: { include: { department: true } }, department: true },
    })
    if (!appointment) return fail('Appointment not found', 404)

    const actor = session?.email || 'ADMIN'
    let newStatus: string | null = null
    let extra: Record<string, unknown> = {}

    switch (action) {
      case 'confirm':
        newStatus = 'CONFIRMED'
        break
      case 'reject':
        newStatus = 'REJECTED'
        break
      case 'cancel':
        newStatus = 'CANCELLED'
        break
      case 'complete':
        newStatus = 'COMPLETED'
        break
      case 'reschedule': {
        const date = clean(body?.date, 10)
        const time = clean(body?.time, 5)
        if (!isDateString(date) || !isTimeString(time)) return fail('Valid date and time are required')
        const conflict = await db.appointment.findFirst({
          where: { doctorId: appointment.doctorId, date, time, status: { notIn: ['CANCELLED', 'REJECTED'] }, id: { not: appointment.id } },
          select: { id: true },
        })
        if (conflict) return fail('That slot is already booked.', 409)
        newStatus = appointment.status === 'CONFIRMED' ? 'CONFIRMED' : 'PENDING'
        extra = { date, time, rescheduleDate: null, rescheduleTime: null }
        break
      }
      case 'apply_reschedule': {
        const date = appointment.rescheduleDate
        const time = appointment.rescheduleTime
        if (!date || !time) return fail('No pending reschedule request on this appointment')
        const conflict = await db.appointment.findFirst({
          where: { doctorId: appointment.doctorId, date, time, status: { notIn: ['CANCELLED', 'REJECTED'] }, id: { not: appointment.id } },
          select: { id: true },
        })
        if (conflict) return fail('The requested slot is now taken. Reject the request instead.', 409)
        newStatus = 'CONFIRMED'
        extra = { date, time, rescheduleDate: null, rescheduleTime: null }
        break
      }
      case 'reject_reschedule':
        newStatus = appointment.status === 'CONFIRMED' ? 'CONFIRMED' : 'PENDING'
        extra = { rescheduleDate: null, rescheduleTime: null }
        break
      case 'approve_cancel':
        newStatus = 'CANCELLED'
        break
      case 'reject_cancel':
        newStatus = appointment.rescheduleDate ? 'RESCHEDULE_REQUESTED' : appointment.status === 'CANCEL_REQUESTED' ? 'CONFIRMED' : appointment.status
        if (newStatus === 'CANCEL_REQUESTED') newStatus = 'CONFIRMED'
        extra = { cancelReason: null }
        break
      default:
        return fail('Unknown action')
    }

    if (!newStatus) return fail('Unknown action')

    const updated = await db.$transaction(async (tx) => {
      const appt = await tx.appointment.update({ where: { id: appointment.id }, data: { status: newStatus!, ...extra } })
      await tx.appointmentStatusHistory.create({
        data: { appointmentId: appointment.id, status: newStatus!, actor, note: note || actionLabel(action) },
      })
      await tx.notification.create({
        data: {
          appointmentId: appointment.id,
          audience: 'PATIENT',
          phone: appointment.phone,
          titleEn: `Appointment ${newStatus.toLowerCase().replace('_', ' ')}`,
          titleBn: `অ্যাপয়েন্টমেন্ট ${statusBn(newStatus)}`,
          bodyEn: `${appointment.reference} is now ${newStatus.replace(/_/g, ' ').toLowerCase()}. ${note || ''}`.trim(),
          bodyBn: `${appointment.reference} এখন ${statusBn(newStatus)}।`,
          type: newStatus === 'CONFIRMED' ? 'SUCCESS' : newStatus === 'REJECTED' || newStatus === 'CANCELLED' ? 'ERROR' : 'INFO',
        },
      })
      await tx.activityLog.create({
        data: { actor, actorEmail: actor, action: 'STATUS_CHANGED', entity: 'APPOINTMENT', entityId: appointment.id, details: `${appointment.reference}: ${appointment.status} -> ${newStatus}` },
      })
      return appt
    })

    const full = await db.appointment.findUnique({
      where: { id: updated.id },
      include: {
        doctor: { select: { nameEn: true, photo: true, specialtyEn: true, consultationFee: true } },
        department: { select: { nameEn: true } },
        statusHistory: { orderBy: { createdAt: 'asc' } },
      },
    })
    return ok({ appointment: full ? serializeAppointment(full, true) : null, message: `Appointment ${action.replace(/_/g, ' ')} successful` })
  } catch (e) {
    console.error(e)
    return fail('Failed to update appointment', 500)
  }
}

function actionLabel(action: string): string {
  switch (action) {
    case 'confirm': return 'Confirmed by hospital'
    case 'reject': return 'Rejected by hospital'
    case 'cancel': return 'Cancelled by hospital'
    case 'complete': return 'Visit completed'
    case 'reschedule': return 'Rescheduled by hospital'
    case 'apply_reschedule': return 'Reschedule request approved'
    case 'reject_reschedule': return 'Reschedule request declined'
    case 'approve_cancel': return 'Cancellation request approved'
    case 'reject_cancel': return 'Cancellation request declined'
    default: return 'Updated'
  }
}

function statusBn(status: string): string {
  switch (status) {
    case 'CONFIRMED': return 'নিশ্চিত হয়েছে'
    case 'REJECTED': return 'প্রত্যাখ্যাত হয়েছে'
    case 'CANCELLED': return 'বাতিল হয়েছে'
    case 'COMPLETED': return 'সম্পন্ন হয়েছে'
    case 'PENDING': return 'অপেক্ষমাণ'
    case 'RESCHEDULE_REQUESTED': return 'সময় পরিবর্তনের অনুরোধ'
    default: return status
  }
}
